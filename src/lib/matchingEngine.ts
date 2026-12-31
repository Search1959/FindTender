import type {
  CompanyProfile,
  EligibilityCheckItem,
  EligibilityStatus,
  MatchResult,
  ScoringWeights,
  TenderRecord,
} from "../types/tender";

export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not stated";
  }
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} Lakh`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatExactINR(value: number | null | undefined): string {
  if (value === null || value === undefined) return "Not stated";
  return `₹${value.toLocaleString("en-IN")}`;
}

export function getDaysRemaining(deadlineIso: string): number {
  const now = new Date("2026-12-31T09:39:00+05:30").getTime();
  const target = new Date(deadlineIso).getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function formatDeadlineShort(deadlineIso: string): string {
  const d = new Date(deadlineIso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function computeMatch(
  tender: TenderRecord,
  profile: CompanyProfile,
  weights: ScoringWeights
): MatchResult {
  const totalWeight =
    weights.serviceCategory +
      weights.technicalSkills +
      weights.eligibility +
      weights.location +
      weights.tenderValue +
      weights.experience || 100;

  const normalize = (w: number) => (w / totalWeight) * 100;

  // 1. Service / Category relevance (30%)
  const catMax = normalize(weights.serviceCategory);
  const directCatMatch = profile.services.includes(tender.category);
  const adjacentMap: Record<string, string[]> = {
    "Healthcare Systems": ["Software & ERP", "Websites & Portals"],
    "Software & ERP": ["Websites & Portals", "AI & Data Analytics"],
    "Websites & Portals": ["Software & ERP", "Digital Marketing & SEO"],
    "Mobile applications": ["Software & ERP", "Healthcare Systems"],
    "AI & Data Analytics": ["Software & ERP"],
    "Digital Marketing & SEO": ["Websites & Portals"],
  };
  const adjacentMatch =
    !directCatMatch &&
    (adjacentMap[tender.category] ?? []).some((adj) =>
      profile.services.includes(adj as CompanyProfile["services"][number])
    );
  const catRatio = directCatMatch ? 1 : adjacentMatch ? 0.45 : 0.05;
  const catScore = Math.round(catMax * catRatio * 10) / 10;
  const catReason = directCatMatch
    ? `Direct expertise match: "${tender.category}".`
    : adjacentMatch
      ? `Adjacent overlap with your enabled services.`
      : `"${tender.category}" is disabled in your expertise profile.`;

  // 2. Technical skills match (25%)
  const skillMax = normalize(weights.technicalSkills);
  const normalizedProfileSkills = new Set(profile.skills.map((s) => s.toLowerCase()));
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  for (const req of tender.requiredSkills) {
    if (normalizedProfileSkills.has(req.toLowerCase())) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }
  const skillRatio =
    tender.requiredSkills.length === 0
      ? 0.7
      : matchedSkills.length / tender.requiredSkills.length;
  const skillScore = Math.round(skillMax * skillRatio * 10) / 10;
  const skillReason =
    tender.requiredSkills.length === 0
      ? "No specific technical skills listed."
      : `${matchedSkills.length} of ${tender.requiredSkills.length} required skills matched.`;

  // 3. Hard Eligibility Checks
  const eligibilityChecks: EligibilityCheckItem[] = [];

  if (tender.gstRequired) {
    const hasGst = Boolean(profile.gstin && profile.gstin.trim().length >= 10);
    eligibilityChecks.push({
      criterion: "GST Registration",
      required: "Valid GSTIN required",
      companyValue: hasGst ? profile.gstin : "Not provided",
      status: hasGst ? "Meets" : "Unknown",
      reason: hasGst
        ? "GSTIN recorded; confirm active GSTR-3B filings."
        : "GSTIN missing from profile.",
    });
  }

  if (tender.minTurnoverINR !== null) {
    if (profile.turnoverValueINR === null || profile.turnoverValueINR <= 0) {
      eligibilityChecks.push({
        criterion: "Annual Turnover",
        required: `≥ ${formatINR(tender.minTurnoverINR)}`,
        companyValue: "Not provided",
        status: "Unknown",
        reason: "Add audited turnover to verify eligibility.",
      });
    } else if (profile.turnoverValueINR >= tender.minTurnoverINR) {
      eligibilityChecks.push({
        criterion: "Annual Turnover",
        required: `≥ ${formatINR(tender.minTurnoverINR)}`,
        companyValue: formatINR(profile.turnoverValueINR),
        status: "Needs human verification",
        reason: "Meets threshold; attach CA-audited balance sheets.",
      });
    } else {
      eligibilityChecks.push({
        criterion: "Annual Turnover",
        required: `≥ ${formatINR(tender.minTurnoverINR)}`,
        companyValue: formatINR(profile.turnoverValueINR),
        status: "Does not meet",
        reason: `Below threshold by ${formatINR(
          tender.minTurnoverINR - profile.turnoverValueINR
        )}.`,
      });
    }
  } else {
    eligibilityChecks.push({
      criterion: "Annual Turnover",
      required: "Not stated",
      companyValue: profile.turnoverValueINR ? formatINR(profile.turnoverValueINR) : "Not provided",
      status: "Unknown",
      reason: "Verify inside official RFP annexure.",
    });
  }

  if (tender.minExperienceYears !== null) {
    const meetsExp = profile.experienceYears >= tender.minExperienceYears;
    eligibilityChecks.push({
      criterion: "Operational Experience",
      required: `≥ ${tender.minExperienceYears} years`,
      companyValue: `${profile.experienceYears} years`,
      status: meetsExp ? "Meets" : "Does not meet",
      reason: meetsExp
        ? "Meets stated years; verify work completion certificates."
        : `Short by ${tender.minExperienceYears - profile.experienceYears} year(s).`,
    });
  }

  for (const cert of tender.requiredCertifications) {
    const hasCert = profile.certifications.some(
      (c) => c.toLowerCase() === cert.toLowerCase()
    );
    eligibilityChecks.push({
      criterion: `Certification: ${cert}`,
      required: cert,
      companyValue: hasCert ? "Held in profile" : "Not listed",
      status: hasCert ? "Meets" : "Does not meet",
      reason: hasCert
        ? "Recorded in profile; verify validity."
        : `Credential "${cert}" not listed.`,
    });
  }

  const meetsCount = eligibilityChecks.filter((c) => c.status === "Meets").length;
  const verifyCount = eligibilityChecks.filter((c) => c.status === "Needs human verification").length;
  const failCount = eligibilityChecks.filter((c) => c.status === "Does not meet").length;
  const unknownCount = eligibilityChecks.filter((c) => c.status === "Unknown").length;

  const hardEligibilityFlags = eligibilityChecks
    .filter((c) => c.status === "Does not meet" || c.status === "Unknown")
    .map((c) => `${c.criterion}: ${c.status}`);

  const hardEligibilityStatus: EligibilityStatus =
    failCount > 0
      ? "Does not meet"
      : unknownCount > 0
        ? "Unknown"
        : verifyCount > 0
          ? "Needs human verification"
          : "Meets";

  const eligMax = normalize(weights.eligibility);
  const eligRatio =
    eligibilityChecks.length === 0
      ? 0.6
      : (meetsCount + verifyCount * 0.8 + unknownCount * 0.35) / eligibilityChecks.length;
  const eligScore = Math.round(eligMax * eligRatio * 10) / 10;
  const eligReason =
    failCount > 0
      ? `${failCount} mandatory condition(s) flagged Does not meet.`
      : unknownCount > 0
        ? `${unknownCount} item(s) remain Unknown.`
        : verifyCount > 0
          ? "Meets thresholds; document review needed."
          : "All checked criteria match profile.";

  // 4. Location relevance (10%)
  const locMax = normalize(weights.location);
  const inPrimaryDistrict = profile.district === tender.district;
  const inCoverage = profile.coverageDistricts.includes(tender.district);
  const locRatio = inPrimaryDistrict ? 1 : inCoverage ? 0.88 : 0.4;
  const locScore = Math.round(locMax * locRatio * 10) / 10;
  const locReason = inPrimaryDistrict
    ? `Home district (${tender.district}).`
    : inCoverage
      ? `In active coverage (${tender.district}).`
      : `Outside preferred coverage (${tender.district}).`;

  // 5. Tender value preference (10%)
  const valMax = normalize(weights.tenderValue);
  let valRatio = 0.6;
  let valReason = "Estimated value not stated.";
  if (tender.estimatedValueINR !== null) {
    if (
      tender.estimatedValueINR >= profile.preferredMinValueINR &&
      tender.estimatedValueINR <= profile.preferredMaxValueINR
    ) {
      valRatio = 1;
      valReason = `Inside target range (${formatINR(profile.preferredMinValueINR)} – ${formatINR(
        profile.preferredMaxValueINR
      )}).`;
    } else if (tender.estimatedValueINR < profile.preferredMinValueINR) {
      valRatio = 0.5;
      valReason = `Below preferred minimum.`;
    } else {
      valRatio = 0.3;
      valReason = `Above preferred maximum.`;
    }
  }
  const valScore = Math.round(valMax * valRatio * 10) / 10;

  // 6. Experience relevance (5%)
  const expMax = normalize(weights.experience);
  let expRatio = 0.7;
  let expReason = "Years not specified.";
  if (tender.minExperienceYears !== null) {
    if (profile.experienceYears >= tender.minExperienceYears + 2) {
      expRatio = 1;
      expReason = `${profile.experienceYears} yrs exceeds ${tender.minExperienceYears} yrs minimum.`;
    } else if (profile.experienceYears >= tender.minExperienceYears) {
      expRatio = 0.85;
      expReason = `${profile.experienceYears} yrs meets ${tender.minExperienceYears} yrs minimum.`;
    } else {
      expRatio = 0.2;
      expReason = `Below ${tender.minExperienceYears} yrs requirement.`;
    }
  }
  const expScore = Math.round(expMax * expRatio * 10) / 10;

  const rawTotal = Math.round(catScore + skillScore + eligScore + locScore + valScore + expScore);
  const totalScore = Math.min(100, Math.max(0, rawTotal));

  const band: MatchResult["band"] =
    totalScore >= 80
      ? "High"
      : totalScore >= 60
        ? "Medium"
        : totalScore >= 40
          ? "Low"
          : "Below Threshold";

  return {
    tenderId: tender.id,
    totalScore,
    band,
    breakdown: {
      serviceCategory: { score: catScore, maxWeight: Math.round(catMax), reason: catReason },
      technicalSkills: {
        score: skillScore,
        maxWeight: Math.round(skillMax),
        matched: matchedSkills,
        missing: missingSkills,
        reason: skillReason,
      },
      eligibility: { score: eligScore, maxWeight: Math.round(eligMax), reason: eligReason },
      location: { score: locScore, maxWeight: Math.round(locMax), reason: locReason },
      tenderValue: { score: valScore, maxWeight: Math.round(valMax), reason: valReason },
      experience: { score: expScore, maxWeight: Math.round(expMax), reason: expReason },
    },
    hardEligibilityStatus,
    hardEligibilityFlags,
    eligibilityChecks,
  };
}

export type GuideTask = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  actionLabel: string;
  url?: string;
};

type RegistrationAnswers = {
  personalId?: string;
  address?: string;
  bank?: string;
};

export type UserProfile = {
  userType: string;
  arrivalStatus: string;
  registration: RegistrationAnswers;
  interests: string[];
};

export function generateRecommendations(profile: UserProfile): GuideTask[] {
  const tasks: GuideTask[] = [];

  const addTask = (task: GuideTask) => {
    if (!tasks.some((existing) => existing.id === task.id)) {
      tasks.push(task);
    }
  };

  const isInterested = (category: string) =>
    profile.interests.includes(category);

  // --------------------------------
  // 1. Arrival-related recommendations
  // --------------------------------

  if (profile.arrivalStatus === "not-arrived") {
    addTask({
      id: "prepare-arrival",
      title: "Prepare for your move to Finland",
      description:
        "Learn about the practical arrangements to consider before moving, including accommodation, travel documents and your initial plans.",
      category: "Getting Started",
      priority: "High",
      actionLabel: "Explore arrival guidance",
    });
  }

  // --------------------------------
  // 2. Personal identity code
  // --------------------------------

  if (profile.registration.personalId === "no") {
    addTask({
      id: "personal-id",
      title: "Find out how to obtain a Finnish personal identity code",
      description:
        "Learn about registration with the Digital and Population Data Services Agency (DVV) and the circumstances in which you may receive a personal identity code.",
      category: "Immigration & Registration",
      priority: "High",
      actionLabel: "Visit DVV",
      url: "https://dvv.fi/en/individuals",
    });
  }

  if (profile.registration.personalId === "in-progress") {
    addTask({
      id: "personal-id-followup",
      title: "Follow up on your personal identity code application",
      description:
        "Check the status of your registration process and whether any additional information is required.",
      category: "Immigration & Registration",
      priority: "Medium",
      actionLabel: "Visit DVV",
      url: "https://dvv.fi/en/individuals",
    });
  }

  // --------------------------------
  // 3. Address registration
  // --------------------------------

  if (profile.registration.address === "no") {
    addTask({
      id: "address-registration",
      title: "Check your address registration",
      description:
        "Find out how to register your move and residential information in Finland. The appropriate process depends on your situation.",
      category: "Immigration & Registration",
      priority: "High",
      actionLabel: "Visit DVV",
      url: "https://dvv.fi/en/individuals",
    });
  }

  if (profile.registration.address === "in-progress") {
    addTask({
      id: "address-followup",
      title: "Check your address registration progress",
      description:
        "Follow up on your registration and check whether DVV needs any additional information.",
      category: "Immigration & Registration",
      priority: "Medium",
      actionLabel: "Visit DVV",
      url: "https://dvv.fi/en/individuals",
    });
  }

  // --------------------------------
  // 4. Bank account
  // --------------------------------

  if (
    profile.registration.bank === "no" &&
    profile.arrivalStatus !== "not-arrived"
  ) {
    addTask({
      id: "bank-account",
      title: "Explore opening a Finnish bank account",
      description:
        "Learn about identification requirements and the documents banks may request when opening an account.",
      category: "Housing & Everyday Life",
      priority: "Medium",
      actionLabel: "Explore banking guidance",
    });
  }

  // --------------------------------
  // 5. Immigration interest
  // --------------------------------

  if (isInterested("immigration")) {
    addTask({
      id: "residence-permit",
      title: "Understand your residence permit conditions",
      description:
        "Review your residence permit validity, conditions and any responsibilities relevant to your situation.",
      category: "Immigration & Registration",
      priority: "High",
      actionLabel: "Visit Migri",
      url: "https://migri.fi/en/home",
    });
  }

  // --------------------------------
  // 6. Employment interest
  // --------------------------------

  if (isInterested("employment")) {
    addTask({
      id: "tax-card",
      title: "Learn about the Finnish tax card",
      description:
        "Understand how tax cards work and when you may need one before receiving salary in Finland.",
      category: "Employment & Taxation",
      priority: "Medium",
      actionLabel: "Visit Vero",
      url: "https://www.vero.fi/en/",
    });

    addTask({
      id: "employment-guidance",
      title: "Explore employment services",
      description:
        "Learn where to find job-search support, employment services and information about working in Finland.",
      category: "Employment & Taxation",
      priority: "Medium",
      actionLabel: "Explore employment information",
    });
  }

  // --------------------------------
  // 7. Healthcare interest
  // --------------------------------

  if (isInterested("healthcare")) {
    addTask({
      id: "healthcare",
      title: "Understand healthcare services in Finland",
      description:
        "Explore public healthcare, occupational healthcare and student healthcare. Which services apply depends on your circumstances.",
      category: "Healthcare & Social Security",
      priority: "Medium",
      actionLabel: "Visit Kela",
      url: "https://www.kela.fi/main-page",
    });
  }

  // --------------------------------
  // 8. Education interest
  // --------------------------------

  if (isInterested("education")) {
    addTask({
      id: "education",
      title: "Explore education and integration opportunities",
      description:
        "Find information about education, Finnish language learning and opportunities to become familiar with Finnish society.",
      category: "Education & Integration",
      priority: "Medium",
      actionLabel: "Explore education guidance",
    });
  }

  // --------------------------------
  // 9. Student-specific recommendations
  // --------------------------------

  if (profile.userType === "student") {
    addTask({
      id: "student-services",
      title: "Explore student services",
      description:
        "Learn about student healthcare, student benefits, student discounts and services offered by your educational institution.",
      category: "Education & Integration",
      priority: "Medium",
      actionLabel: "Explore student guidance",
    });
  }

  // --------------------------------
  // 10. Housing interest
  // --------------------------------

  if (isInterested("housing")) {
    addTask({
      id: "housing",
      title: "Explore housing and everyday services",
      description:
        "Learn about rental housing, tenant responsibilities, public transport and practical everyday services.",
      category: "Housing & Everyday Life",
      priority: "Medium",
      actionLabel: "Explore housing guidance",
    });
  }

  // --------------------------------
  // 11. General information
  // --------------------------------

  if (isInterested("general")) {
    addTask({
      id: "general-information",
      title: "Discover everyday life in Finland",
      description:
        "Explore useful information about Finnish society, public services, everyday customs and practical matters.",
      category: "General Information",
      priority: "Low",
      actionLabel: "Explore general information",
    });
  }

  // --------------------------------
  // 12. Default recommendation
  // --------------------------------

  if (tasks.length === 0) {
    addTask({
      id: "explore-services",
      title: "Explore services available in Finland",
      description:
        "Start by exploring the main services and practical information available to international residents.",
      category: "Getting Started",
      priority: "Low",
      actionLabel: "Explore services",
    });
  }

  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  return tasks.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );
}

import OpenAI from "openai";

const hasValidApiKey = () => {
  const key = process.env.OPENAI_API_KEY;
  return key && key.trim() !== "" && !key.includes("your_openai_api_key");
};

const getMockAnalysis = (resumeText, jobDescription) => {
  const commonKeywords = [
    'react', 'node', 'express', 'mongodb', 'javascript', 'typescript', 'python', 'java', 'aws', 
    'docker', 'kubernetes', 'sql', 'nosql', 'git', 'ci/cd', 'agile', 'scrum', 'html', 'css', 
    'redux', 'graphql', 'rest api', 'jest', 'testing', 'security', 'cloud', 'devops', 
    'microservices', 'c++', 'c#', 'php', 'ruby', 'rails', 'angular', 'vue', 'django', 
    'flask', 'springboot', 'postgres', 'mysql', 'redis', 'firebase', 'figma', 'ui/ux'
  ];

  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  const jdKeywords = commonKeywords.filter(kw => {
    const escaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(jdLower);
  });

  // If no common keywords found in JD, pick a default set
  const finalJdKeywords = jdKeywords.length > 0 ? jdKeywords : ['react', 'node', 'javascript', 'git'];

  const matchedKeywords = finalJdKeywords.filter(kw => {
    const escaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(resumeLower);
  });

  const missingKeywords = finalJdKeywords.filter(kw => !matchedKeywords.includes(kw));

  const capitalize = s => s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const displayMatched = matchedKeywords.map(capitalize);
  const displayMissing = missingKeywords.map(capitalize);

  const matchRatio = finalJdKeywords.length > 0 ? matchedKeywords.length / finalJdKeywords.length : 0.7;
  const baseScore = Math.round(55 + matchRatio * 40);
  const overallScore = Math.min(98, Math.max(40, baseScore));
  const atsScore = Math.min(98, Math.max(40, Math.round(baseScore - 3 + Math.random() * 6)));

  const verdict = overallScore >= 80 
    ? "Excellent match! The resume strongly aligns with the core requirements of this role."
    : overallScore >= 65 
      ? "Good potential, but some key technical requirements and qualifications are missing."
      : "Weak match. The resume lacks several critical technical skills specified in the job description.";

  const strengths = [
    `Presence of key skills like ${displayMatched.slice(0, 3).join(', ') || 'general experience'} matching the description`,
    "Clean resume structure and readable layout",
    "Relevancy of background matches the specified industry domain"
  ];

  const improvements = [
    displayMissing.length > 0 
      ? `Acquire and list experience with missing skills: ${displayMissing.slice(0, 3).join(', ')}`
      : "Add more quantifiable metrics and impact data to experience descriptions",
    "Tailor the professional summary to better match the target job description",
    "Ensure consistent formatting and check for spelling or grammatical consistency",
    "Include links to live projects or active GitHub repository profiles"
  ];

  return {
    overallScore,
    atsScore,
    sections: {
      summary: { 
        score: Math.min(100, overallScore + 5), 
        feedback: "Professional summary is structured well but could be more impactful.", 
        suggestion: "Tailor the introductory summary to align directly with the primary keywords in the job description." 
      },
      skills: { 
        score: Math.round(matchRatio * 100), 
        feedback: `Matched ${matchedKeywords.length} out of ${finalJdKeywords.length} identified keywords.`, 
        suggestion: displayMissing.length > 0 
          ? `Consider adding key skills like: ${displayMissing.join(', ')}.` 
          : "Your listed skills are a great match for the role." 
      },
      experience: { 
        score: Math.min(100, Math.round(overallScore - 2)), 
        feedback: "Relevant experience is listed, but lacks quantifiable business impact metrics.", 
        suggestion: "Use the X-Y-Z formula (Accomplished [X] as measured by [Y], by doing [Z]) for project bullet points." 
      },
      education: { 
        score: 90, 
        feedback: "Academic qualification is clearly presented and relevant to the domain.", 
        suggestion: "No changes required, but you could highlight relevant coursework or projects if applicable." 
      },
      formatting: { 
        score: 85, 
        feedback: "Clean layout, easy to parse and scan.", 
        suggestion: "Ensure file name is professional (e.g., Firstname_Lastname_Resume.pdf)." 
      }
    },
    matchedKeywords: displayMatched,
    missingKeywords: displayMissing,
    strengths,
    improvements,
    verdict
  };
};

export const analyzeResume = async (resumeText, jobDescription) => {
  if (!hasValidApiKey()) {
    console.warn("[WARNING] OPENAI_API_KEY is not configured or is a placeholder. Using dynamic mock analysis fallback.");
    // Simulate a slight delay to mimic API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    return getMockAnalysis(resumeText, jobDescription);
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = `
You are an expert ATS (Applicant Tracking System) and HR specialist. Analyze the resume against the job description and return a detailed JSON report.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:
{
  "overallScore": <number 0-100>,
  "atsScore": <number 0-100>,
  "sections": {
    "summary": { "score": <0-100>, "feedback": "<string>", "suggestion": "<string>" },
    "skills": { "score": <0-100>, "feedback": "<string>", "suggestion": "<string>" },
    "experience": { "score": <0-100>, "feedback": "<string>", "suggestion": "<string>" },
    "education": { "score": <0-100>, "feedback": "<string>", "suggestion": "<string>" },
    "formatting": { "score": <0-100>, "feedback": "<string>", "suggestion": "<string>" }
  },
  "matchedKeywords": ["<keyword1>", "<keyword2>"],
  "missingKeywords": ["<keyword1>", "<keyword2>"],
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "improvements": ["<improvement1>", "<improvement2>", "<improvement3>", "<improvement4>", "<improvement5>"],
  "verdict": "<one sentence overall verdict>"
}
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert ATS (Applicant Tracking System) and HR specialist. Analyze the resume against the job description and return a detailed JSON report."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const text = response.choices[0].message.content;
    return JSON.parse(text);
  } catch (err) {
    console.error("Failed to parse OpenAI API response:", err);
    throw new Error("Failed to parse analysis result from OpenAI API. Please try again.");
  }
};

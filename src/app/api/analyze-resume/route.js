

import { NextResponse } from "next/server";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Load PDF parser on the server.
const pdfParse = require("pdf-parse/lib/pdf-parse.js");




const SKILL_DICTIONARY = [
  { name: "Python", aliases: ["python"] },
  { name: "JavaScript", aliases: ["javascript", "js"] },
  { name: "TypeScript", aliases: ["typescript"] },
  { name: "React", aliases: ["react", "reactjs", "react.js"] },
  { name: "Next.js", aliases: ["next.js", "nextjs"] },
  { name: "Node.js", aliases: ["node.js", "nodejs"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3"] },
  { name: "Tailwind CSS", aliases: ["tailwind", "tailwind css"] },
  { name: "SQL", aliases: ["sql"] },
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"] },
  { name: "MySQL", aliases: ["mysql"] },
  { name: "MongoDB", aliases: ["mongodb"] },
  { name: "Java", aliases: ["java"] },
  { name: "C++", aliases: ["c++"] },
  { name: "C", aliases: ["c programming", "c language"] },
  { name: "Git", aliases: ["git"] },
  { name: "GitHub", aliases: ["github"] },
  { name: "Docker", aliases: ["docker"] },
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "REST API", aliases: ["rest api", "restful api"] },
  { name: "Machine Learning", aliases: ["machine learning"] },
  { name: "Deep Learning", aliases: ["deep learning"] },
  { name: "Artificial Intelligence", aliases: ["artificial intelligence"] },
  { name: "Data Analysis", aliases: ["data analysis", "data analytics"] },
  { name: "Pandas", aliases: ["pandas"] },
  { name: "NumPy", aliases: ["numpy"] },
  { name: "Scikit-learn", aliases: ["scikit-learn", "sklearn"] },
  { name: "TensorFlow", aliases: ["tensorflow"] },
  { name: "PyTorch", aliases: ["pytorch"] },
  { name: "Flask", aliases: ["flask"] },
  { name: "Django", aliases: ["django"] },
  { name: "FastAPI", aliases: ["fastapi"] },
  { name: "Excel", aliases: ["excel"] },
  { name: "Power BI", aliases: ["power bi"] },
  { name: "Tableau", aliases: ["tableau"] },
  { name: "Figma", aliases: ["figma"] },
];

function containsSkill(text, alias) {
  const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const pattern = new RegExp(
    `(^|[^a-zA-Z0-9])${escaped}(?=$|[^a-zA-Z0-9])`,
    "i"
  );

  return pattern.test(text);
}

function extractSkills(text) {
  return SKILL_DICTIONARY
    .filter((skill) =>
      skill.aliases.some((alias) => containsSkill(text, alias))
    )
    .map((skill) => skill.name);
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("resume");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "Please upload a PDF resume." },
        { status: 400 }
      );
    }

    const MAX_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "PDF must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded PDF is empty." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Check the PDF file signature.
    if (buffer.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json(
        { error: "Only valid PDF files are supported." },
        { status: 400 }
      );
    }

    let pdfData;

    try {
      pdfData = await pdfParse(buffer);
    } catch {
      return NextResponse.json(
        {
          error:
            "Could not read this PDF. Try a text-based, non-password-protected resume.",
        },
        { status: 422 }
      );
    }

    const resumeText = pdfData.text || "";

    if (!resumeText.trim()) {
      return NextResponse.json(
        {
          error:
            "No readable text found. Scanned image PDFs are not supported yet.",
        },
        { status: 422 }
      );
    }

    const skills = extractSkills(resumeText);

    return NextResponse.json({
      success: true,
      fileName: file.name,
      pages: pdfData.numpages,
      skills,
      totalSkills: skills.length,
      message: "Resume analyzed successfully.",
    });
  } catch (error) {
    console.error("Resume analysis error:", error);

    return NextResponse.json(
      { error: "Unable to process the resume." },
      { status: 500 }
    );
  }
}

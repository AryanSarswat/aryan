export interface TechItem {
  name: string;
  category: "language" | "ml" | "web" | "tools";
}

export const techStack: TechItem[] = [
  // Languages
  { name: "Python", category: "language" },
  { name: "C++", category: "language" },
  { name: "Java", category: "language" },
  { name: "TypeScript", category: "language" },
  { name: "JavaScript", category: "language" },
  { name: "SQL", category: "language" },
  { name: "Swift", category: "language" },
  { name: "Bash", category: "language" },
  { name: "LaTeX", category: "language" },

  // ML/AI Frameworks & Libraries
  { name: "PyTorch", category: "ml" },
  { name: "TensorFlow", category: "ml" },
  { name: "Hugging Face", category: "ml" },
  { name: "scikit-learn", category: "ml" },
  { name: "OpenCV", category: "ml" },
  { name: "Pandas", category: "ml" },
  { name: "NumPy", category: "ml" },
  { name: "Keras", category: "ml" },
  { name: "ONNX", category: "ml" },
  { name: "Ray", category: "ml" },
  { name: "Transformers", category: "ml" },
  { name: "LangChain", category: "ml" },
  { name: "Weights & Biases", category: "ml" },
  { name: "MLflow", category: "ml" },
  { name: "Stable Diffusion", category: "ml" },
  { name: "CatBoost", category: "ml" },
  { name: "XGBoost", category: "ml" },
  { name: "LangSmith", category: "ml" },
  { name: "Langfuse", category: "ml" },
  { name: "LiteLLM", category: "ml" },
  { name: "MCP", category: "ml" },

  // Web Development
  { name: "React", category: "web" },
  { name: "Next.js", category: "web" },
  { name: "FastAPI", category: "web" },
  { name: "Flask", category: "web" },
  { name: "Node.js", category: "web" },
  { name: "REST API", category: "web" },

  // Tools & Infrastructure
  { name: "Docker", category: "tools" },
  { name: "Kubernetes", category: "tools" },
  { name: "Databricks", category: "tools" },
  { name: "Flyte", category: "tools" },
  { name: "ROS2", category: "tools" },
  { name: "Playwright", category: "tools" },
  { name: "Git", category: "tools" },
  { name: "GitHub", category: "tools" },
  { name: "AWS", category: "tools" },
  { name: "GCP", category: "tools" },
  { name: "Azure", category: "tools" },
  { name: "Linux", category: "tools" },
  { name: "Apache Spark", category: "tools" },
  { name: "Airflow", category: "tools" },
  { name: "Redis", category: "tools" },
  { name: "PostgreSQL", category: "tools" },
  { name: "Jenkins", category: "tools" },
  { name: "GitHub Actions", category: "tools" },
  { name: "Jupyter", category: "tools" },
  { name: "VS Code", category: "tools" },
  { name: "Vim", category: "tools" },
];

export const categoryLabels: Record<TechItem["category"], string> = {
  language: "Languages",
  ml: "ML & AI",
  web: "Web Development",
  tools: "Tools & Infrastructure",
};

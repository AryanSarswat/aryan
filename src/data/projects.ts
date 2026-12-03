export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  techStack: string[];
  image?: string;
  link?: string;
}

export const projects: Project[] = [
  {
    id: 1,
    title: "Cobalt: Scalable Teleoperation",
    category: "Robotics/AI",
    description: "My master’s thesis: a teleoperation platform for robot learning at scale, built on vectorized environments and load-balanced infrastructure.",
    techStack: ["Python", "Simulation", "GPU", "Robotics"],
    link: "https://cobalt-teleop.github.io/",
    image: "/aryan/cobalt/cobalt_gif.gif",
  },
  {
    id: 2,
    title: "Efficient Backdoor Unlearning",
    category: "LLM Security",
    description: "Early detection and removal of backdoors in language models using SPECTRE’s covariance estimation.",
    techStack: ["Python", "PyTorch", "LLMs", "Security"],
    link: "https://github.com/AryanSarswat/Efficient-Backdoor-Unlearning",
    image: "/aryan/efficient_backdoor/poison_removed.png",
  },
  {
    id: 3,
    title: "Zero-Shot Adaptation Policy",
    category: "Robotics/AI",
    description: "Diffusion-based trajectory planners with LLM-generated loss functions for zero-shot policy adaptation in MetaWorld.",
    techStack: ["Python", "Diffusion Models", "LLMs", "Reinforcement Learning"],
    link: "https://github.com/AryanSarswat/Zero-Shot-Adaptation-Policy",
    image: "/aryan/zero_shot_policy/mt10.gif",
  },
  {
    id: 4,
    title: "Efficient-Selection-via-Pruning",
    category: "ML Efficiency",
    description: "A data selection method for active learning that prunes and quantizes models for a 1.2 to 2x speed-up.",
    techStack: ["Python", "PyTorch", "Pruning", "Quantization"],
    link: "https://github.com/AryanSarswat/Efficient-Selection-via-Pruning",
    image: "/aryan/svp/results.png",
  },
  {
    id: 5,
    title: "Deep RL in 3D Connect 4",
    category: "Reinforcement Learning",
    description: "DQN, Actor-Critic, and PPO trained through self-play, beating Minimax agents.",
    techStack: ["Python", "PyTorch", "DQN", "PPO"],
    link: "https://github.com/AryanSarswat/Deep-RL-in-3D-Connect-4",
    image: "/aryan/3d_connect_4/cover.jpg",
  },
  {
    id: 6,
    title: "Historical Document Restoration",
    category: "Computer Vision",
    description: "A Pix2Pix GAN that reconstructs damaged documents, plus a fine-tuned TrOCR for better OCR accuracy.",
    techStack: ["Python", "GANs", "Pix2Pix", "TrOCR"],
    link: "https://github.com/AryanSarswat/Historical-Document-Restoration",
    image: "/aryan/historical_document_restoration/results_screenshot.png",
  },
];

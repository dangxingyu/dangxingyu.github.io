import { PersonalInfo, Publication, Talk } from '../types';

export const personalInfo: PersonalInfo = {
  name: "Xingyu Dang",
  title: "PhD Student at Princeton University",
  bio: "Hi! I am Xingyu Dang, a second-year PhD student at CS department of Princeton University, working with [Prof. Sanjeev Arora](https://www.cs.princeton.edu/~arora/). I graduated from Yao Class, Tsinghua University. During my undergraduate study, I was fortunate to work under the guidance of [Prof. Aditi Raghunathan](https://www.cs.cmu.edu/~aditirag/), [Prof. Kaifeng Lyu](https://kaifeng.ac/) and [Prof. Yang Yuan](http://people.iiis.tsinghua.edu.cn/~yuanyang/en.html). \n\n I currently work on modern LLM research, especially pretraining at scale, data-constrained optimization, and recursive self-improvement (RSI).\n\nPreviously, I interned at ByteDance Seed, building pretraining scaling ladders for norm-preserved training.",
  email: "xingyudang@gmail.com",
  avatar: "/avatar.jpg",
  social: {
    github: "https://github.com/dangxingyu",
    linkedin: "https://www.linkedin.com/in/xingyu-dang-87b315267/",
    twitter: "https://x.com/xingyudang",
    scholar: "https://scholar.google.com/citations?hl=en&user=_qG6rGkAAAAJ"
  },
  researchInterests: [
    "Pretraining & Scaling",
    "Data-Constrained Optimization",
    "Reasoning",
    "Recursive Self-Improvement",
    "Learning Theory"
  ]
};

export const publications: Publication[] = [
  {
    id: "7",
    title: "The Best Optimizer Depends on Batch Size",
    authors: ["Xingyu Dang*", "Kaiyue Wen*", "Sadhika Malladi"],
    venue: "arXiv preprint",
    year: 2026,
    type: "preprint",
    pdf: "https://arxiv.org/abs/2610.08975",
    summary: "optimizer rankings can reverse with batch size, even after retuning"
  },
  {
    id: "6",
    title: "Learning What to Remember: Test-Time Training via Context Distillation",
    authors: ["Zixuan Wang*", "Xingyu Dang*", "Rui-Jie Zhu", "Zixin Wen", "Hengyu Fu", "Wenhao Chai", "Jason D. Lee"],
    venue: "NeurIPS 2026",
    presentation: "Poster",
    year: 2026,
    type: "conference",
    pdf: "https://arxiv.org/abs/2608.01672",
    summary: "context distillation as a test-time objective"
  },
  {
    id: "5",
    title: "Fantastic Pretraining Optimizers and Where to Find Them II: Hyperball Optimization",
    authors: ["Kaiyue Wen", "Xingyu Dang", "Kaifeng Lyu", "Tengyu Ma", "Percy Liang"],
    venue: "arXiv preprint",
    year: 2026,
    type: "preprint",
    pdf: "https://arxiv.org/abs/2606.16899",
    summary: "weight-normalized training"
  },
  {
    id: "4",
    title: "The Power of Power Law: Asymmetry Enables Compositional Reasoning",
    authors: ["Zixuan Wang", "Xingyu Dang", "Jason D. Lee", "Kaifeng Lyu"],
    venue: "ICML 2026",
    presentation: "Spotlight",
    award: {
      venue: "LIT @ ICLR 2026",
      label: "Best Paper Finalist"
    },
    year: 2026,
    type: "conference",
    pdf: "https://arxiv.org/abs/2604.22951",
    summary: "why power-law data beats uniformly reweighted data for compositional reasoning"
  },
  {
    id: "3",
    title: "Escaping the Cognitive Well: Efficient Competition Math with Off-the-Shelf Models",
    authors: ["Xingyu Dang*", "Rohit Agarwal*", "Rodrigo Porto", "Anirudh Goyal", "Liam H Fowl*", "Sanjeev Arora"],
    venue: "NeurIPS 2026",
    presentation: "Oral",
    year: 2026,
    type: "conference",
    pdf: "https://arxiv.org/abs/2602.16793",
    summary: "SOTA IMO problem solver scaffolding"
  },
  {
    id: "1",
    title: "Weight Ensembling Improves Reasoning in Language Models",
    authors: ["Xingyu Dang*", "Christina Baek*", "Kaiyue Wen", "Zico Kolter", "Aditi Raghunathan"],
    venue: "COLM 2025",
    year: 2025,
    type: "conference",
    pdf: "https://arxiv.org/abs/2504.10478",
    summary: "why increasing top-1 hurts top-k on SFT & RL, and how to fix it"
  },
  {
    id: "2",
    title: "RNNs are not Transformers: The Key Bottleneck on In-context Retrieval",
    authors: ["Kaiyue Wen*", "Xingyu Dang*", "Kaifeng Lyu"],
    venue: "ICLR 2025",
    year: 2024,
    type: "conference",
    pdf: "https://arxiv.org/abs/2402.18510",
    summary: "representation gap between RNNs and Transformers (both with CoT!)"
  }
];

export const talks: Talk[] = [
  {
    id: "neurips-oral-cognitive-well-2026",
    title: "Escaping the Cognitive Well: Efficient Competition Math with Off-the-Shelf Models",
    host: "NeurIPS 2026, Atlanta",
    series: "Oral",
    date: "Dec 9, 2026",
    year: 2026,
    url: "/talks/Cognitive-Well_Talk_NeurIPS2026.pdf",
    linkLabel: "Slides"
  },
  {
    id: "mbzuai-ifm-megakernel-2026",
    title: "A Megakernel per Model",
    host: "Institute of Foundation Models, MBZUAI",
    date: "Dec 3, 2026",
    year: 2026,
    url: "/talks/Megakernel-per-Model_Talk_MBZUAI-IFM2026.pdf",
    linkLabel: "Slides"
  },
  {
    id: "pku-cmlr-batch-size-2026",
    title: "The Best Optimizer Depends on Batch Size",
    host: "Center for Machine Learning Research, Peking University",
    date: "Nov 5, 2026",
    year: 2026,
    url: "/talks/Best-Optimizer-Batch-Size_Talk_PKU2026.pdf",
    linkLabel: "Slides"
  },
  {
    id: "lit-power-law-2026",
    title: "The Power of Power Law: Asymmetry Enables Compositional Reasoning",
    host: "ICLR 2026 LIT Workshop",
    date: "Apr 27, 2026",
    year: 2026,
    url: "/talks/Power-Law_Talk_LIT2026.pdf",
    linkLabel: "Slides"
  },
  {
    id: "pli-hyperball-2026",
    title: "Hyperball Optimizer",
    host: "Princeton Language and Intelligence",
    series: "Seminar Lunch Series",
    date: "Feb 5, 2026",
    year: 2026,
    url: "https://pli.princeton.edu/events/2026/hyperball-optimizer",
    linkLabel: "PLI"
  }
];

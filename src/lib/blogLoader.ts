import { BlogPost } from '../types';

// Blog metadata: local HTML posts or independently hosted articles.
const blogPostsData: BlogPost[] = [
  {
    id: 'open-weights-stay-finetunable',
    title: 'Open Weights Stay Finetunable',
    slug: 'open-weights-stay-finetunable',
    excerpt: 'We set out to build "run-only weights"—models anyone can run locally, but nobody can cheaply adapt. Four training obstacles vanished when we froze the checkpoint, pretraining kept linear features readable, and late erasure turned into a 1-label pointer.',
    content: '',
    publishedAt: '2026-12-17',
    tags: ['Anti-Finetuning', 'Theory', 'Cryptography', 'Open Weights'],
    readingTime: 11,
    cover: '/covers/blog-open-weights-stay-finetunable.webp',
  },
  {
    id: 'in-context-weights',
    title: 'In-Context Weights',
    slug: 'in-context-weights',
    url: 'https://dangxingyu.github.io/in-context-weights/',
    excerpt: 'We wrote an LLM that serves as a general LLM interpreter: put the weights of another LLM in its prompt, and it runs that model. We ran 13 language models this way, from GPT-2 to the mixture-of-experts Qwen3-30B-A3B, and every next token is the same as with the model run directly.',
    content: '',
    publishedAt: '2026-12-08',
    tags: ['In-Context Weights', 'Interpreters', 'Architecture', 'Language Models'],
    readingTime: 50,
    cover: '/covers/blog-in-context-weights.webp',
  },
  {
    id: 'megakernel',
    title: 'A Megakernel per Model',
    slug: 'megakernel',
    url: 'https://dangxingyu.github.io/megakernel/',
    excerpt: 'Claude wrote a megakernel for each of eight open models and built an inference engine around it. With the checkpoint\'s own number formats the engines are 1.13 to 1.77 times as fast as the fastest general engine at batch size 1, and up to 2.05 times with lossless model-specific weight storage; every engine passes a test suite the agents cannot modify before it is timed.',
    content: '',
    publishedAt: '2026-11-18',
    tags: ['Inference', 'Megakernels', 'Coding Agents', 'GPU'],
    readingTime: 15,
    cover: '/covers/blog-megakernel.webp',
  },
  {
    id: 't3',
    title: 'Training-Time Testing for Data-Constrained Pretraining',
    slug: 't3',
    excerpt: 'Inside every training step, T³ takes a trial step on half of the batch, tests it on the other half, and updates with the meta-gradient. Added to tuned data-constrained recipes with no hyperparameter changed, it lowers validation loss by 0.012 to 0.015 nats per token at 300M, 600M and 1.4B parameters, and T³ scripts hold the current records on both SlowRun tracks.',
    content: '',
    publishedAt: '2026-11-12',
    tags: ['Pretraining', 'Data-Constrained', 'Meta-Learning', 'Language Models'],
    readingTime: 13,
    cover: '/covers/blog-t3-ink.webp',
  },
  {
    id: 'batch-size',
    title: 'The Best Optimizer Depends on Batch Size',
    slug: 'batch-size',
    url: 'https://batch-size-scaling.com/',
    excerpt: 'Optimizer rankings can reverse as batch size changes, even after retuning every optimizer at every batch size. In language-model pretraining, keeping small-batch updates in the sharpest 0.001% of matrix directions removes up to 59.5% of the error from scaling the batch size.',
    content: '',
    publishedAt: '2026-09-29',
    tags: ['Optimization', 'Batch Size', 'Interactive', 'Language Models'],
    readingTime: 12,
    cover: '/covers/blog-batch-size.webp',
  },
  {
    id: 'rlvr-ttlm',
    title: 'RLVR is Time-Traveling',
    slug: 'rlvr-ttlm',
    excerpt: "In this blog, we'll connect RLVR to the modeling of Time-Traveling Turing Machines (TTTMs). We'll see that a \"one-bit signal from the future\" leads, mathematically, to the same equations that govern KL-regularized RLVR.",
    content: '', // Not needed - HTML is served directly from public/blog/
    publishedAt: '2025-11-08',
    tags: ['RLVR', 'Reinforcement Learning', 'Theory', 'Language Models'],
    readingTime: 12,
    cover: '/covers/blog-rlvr-ttlm.webp',
  },
];

// Get all blog posts
export const getBlogPosts = (): BlogPost[] => {
  // Return pre-defined blog posts metadata
  // Entries may point to local HTML or a standalone research site.
  return [...blogPostsData].sort((a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
};

/**
 * Display date for a post. Built from explicit local components:
 * `new Date('2025-11-08')` parses as UTC midnight, which formats as the
 * previous day in any timezone behind UTC — the post dated 2025-11-08 once
 * rendered as "November 7, 2025".
 */
export const formatPostDate = (publishedAt: string): string => {
  const [y, m, d] = publishedAt.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/** Articles use document navigation, including independently hosted posts. */
export const postHref = (post: BlogPost): string => post.url ?? `/blog/${post.slug}.html`;

// Get a single blog post by slug
export const getBlogPost = (slug: string): BlogPost | undefined => {
  const posts = getBlogPosts();
  return posts.find(post => post.slug === slug);
};
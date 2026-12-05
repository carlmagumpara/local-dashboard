// Bundled inspirational quotes (offline; no external API). One is picked per
// day; users can move through them manually.
export const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Simplicity is the soul of efficiency.', author: 'Austin Freeman' },
  { text: 'What you do today can improve all your tomorrows.', author: 'Ralph Marston' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Robin Sharma' },
  { text: 'You do not have to be great to start, but you have to start to be great.', author: 'Zig Ziglar' },
  { text: 'The best way to predict the future is to create it.', author: 'Peter Drucker' },
  { text: 'A calm mind brings inner strength and self-confidence.', author: 'Dalai Lama' },
  { text: 'Done is better than perfect.', author: 'Sheryl Sandberg' },
  { text: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { text: 'Your time is limited, so do not waste it living someone else\'s life.', author: 'Steve Jobs' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },
  { text: 'Progress, not perfection.', author: 'Unknown' },
  { text: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
  { text: 'Creativity is intelligence having fun.', author: 'Albert Einstein' },
  { text: 'Make each day your masterpiece.', author: 'John Wooden' },
  { text: 'Simplicity boils down to focus.', author: 'Craig Federighi' },
  { text: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
  { text: 'You are never too old to set another goal or to dream a new dream.', author: 'C. S. Lewis' },
  { text: 'Believe you can and you are halfway there.', author: 'Theodore Roosevelt' },
  { text: 'Quality is not an act, it is a habit.', author: 'Aristotle' },
  { text: 'Everything you need is within you.', author: 'Rumi' },
  { text: 'Be yourself; everyone else is already taken.', author: 'Oscar Wilde' },
  { text: 'Turn your wounds into wisdom.', author: 'Rumi' },
  { text: 'The cave you fear to enter holds the treasure you seek.', author: 'Joseph Campbell' },
  { text: 'Do not wait to strike till the iron is hot, but make it hot by striking.', author: 'William Butler Yeats' },
  { text: 'What we think, we become.', author: 'Buddha' },
  { text: 'Happiness depends upon ourselves.', author: 'Aristotle' },
  { text: 'Keep your face always toward the sunshine and shadows will fall behind you.', author: 'Walt Whitman' },
]

export function quoteForDate(date = new Date(), offset = 0) {
  const start = new Date(date.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((date - start) / 86400000)
  const idx = (((dayOfYear + offset) % QUOTES.length) + QUOTES.length) % QUOTES.length
  return QUOTES[idx]
}

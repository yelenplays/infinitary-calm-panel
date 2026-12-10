// Each line is word for word as its Wikiquote page lists it under a named
// source; some are a sentence taken from a longer passage. None is from a page's
// "attributed", "disputed" or "misattributed" part.

export type Quote = { text: string; author: string; source: string };

const LIST: [text: string, author: string, source: string][] = [
  ["Well done is better than well said.", "Benjamin Franklin", "Poor Richard's Almanack, 1737"],
  ["The best way out is always through.", "Robert Frost", "A Servant to Servants, 1914"],
  ["It is good to have an end to journey towards; but it is the journey that matters, in the end.", "Ursula K. Le Guin", "The Left Hand of Darkness, 1969"],
  ["Life is like riding a bicycle. To keep your balance you must keep moving.", "Albert Einstein", "Letter to his son Eduard, 1930"],
  ["Nothing is particularly hard if you subdivide it into small jobs.", "Henry Ford", "Industrial Management interview, 1927"],
  ["No need to hurry. No need to sparkle. No need to be anybody but oneself.", "Virginia Woolf", "A Room of One's Own, 1929"],
  ["I'm not afraid of storms, for I'm learning how to sail my ship.", "Louisa May Alcott", "Little Women, 1868"],
  ["Almost everything will work again if you unplug it for a few minutes, including you.", "Anne Lamott", "Facebook post, 2015"],
  ["If there is no struggle, there is no progress.", "Frederick Douglass", "Speech on West India Emancipation, 1857"],
  ["The beginning is the most important part of any work.", "Plato", "The Republic 377a, tr. Jowett"],
  ["Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.", "Samuel Beckett", "Worstward Ho, 1983"],
  ["The art of being wise is the art of knowing what to overlook.", "William James", "The Principles of Psychology, 1890"],
  ["We suffer more often in imagination than in reality.", "Seneca", "Letters to Lucilius 13, tr. Gummere"],
  ["How we spend our days is, of course, how we spend our lives.", "Annie Dillard", "The Writing Life, 1989"],
  ["If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.", "Henry David Thoreau", "Walden, 1854"],
  ["What stands in the way becomes the way.", "Marcus Aurelius", "Meditations 5.20, tr. Hays"],
  ["You must do the thing you think you cannot do.", "Eleanor Roosevelt", "You Learn by Living, 1960"],
  ["Far and away the best prize that life offers is the chance to work hard at work worth doing.", "Theodore Roosevelt", "Speech at Syracuse, 1903"],
  ["I have no special talents. I am only passionately curious.", "Albert Einstein", "Letter to Carl Seelig, 1952"],
  ["Breathing in, I calm my body. Breathing out, I smile.", "Thich Nhat Hanh", "Being Peace, 1987"],
  ["In the middle of winter I at last discovered that there was in me an invincible summer.", "Albert Camus", "Return to Tipasa, 1954, translated"],
  ["Not everything that is faced can be changed; but nothing can be changed until it is faced.", "James Baldwin", "New York Times Book Review, 1962"],
  ["While we are postponing, life speeds by.", "Seneca", "Letters to Lucilius 1, tr. Gummere"],
  ["Tell me, what is it you plan to do with your one wild and precious life?", "Mary Oliver", "The Summer Day, in New and Selected Poems, 1992"],
  ["Optimism is the faith that leads to achievement; nothing can be done without hope.", "Helen Keller", "Optimism, 1903"],
  ["Instructions for living a life: Pay attention. Be astonished. Tell about it.", "Mary Oliver", "Sometimes, in Red Bird, 2008"],
  ["To travel hopefully is a better thing than to arrive.", "Robert Louis Stevenson", "El Dorado, in Virginibus Puerisque, 1881"],
  ["It seems that perfection is attained not when there is nothing more to add, but when there is nothing more to remove.", "Antoine de Saint-Exupéry", "Wind, Sand and Stars, 1939, translated"],
  ["The only thing we have to fear is fear itself.", "Franklin D. Roosevelt", "First inaugural address, 1933"],
  ["After climbing a great hill, one only finds that there are many more hills to climb.", "Nelson Mandela", "Long Walk to Freedom, 1994"],
  ["Attention is the rarest and purest form of generosity.", "Simone Weil", "Letter to Joë Bousquet, 1942, translated"],
  ["How wonderful it is that no one has to wait, but can start right now to gradually change the world!", "Anne Frank", "Give!, 1944, translated"],
  ["I am no bird; and no net ensnares me.", "Charlotte Brontë", "Jane Eyre, 1847"],
  ["It’s like driving a car at night. You never see further than your headlights, but you can make the whole trip that way.", "E. L. Doctorow", "On writing, in Writers at Work, 1988"],
  ["’Tis not in mortals to command success, but we’ll do more, Sempronius; we’ll deserve it.", "Joseph Addison", "Cato, 1713"],
  ["Have nothing in your houses that you do not know to be useful, or believe to be beautiful.", "William Morris", "The Beauty of Life, lecture, 1880"],
  ["The best is the enemy of the good.", "Voltaire", "La Bégueule, 1772, translated"],
  ["Waste no more time arguing what a good man should be. Be one.", "Marcus Aurelius", "Meditations 10.16, translated"],
  ["Diligence is the mother of good fortune.", "Miguel de Cervantes", "Don Quixote, 1605–1615, translated"],
  ["Our lack of confidence is not the result of difficulty. The difficulty comes from our lack of confidence.", "Seneca", "Letters to Lucilius 104, tr. Gummere"],
];

export function quoteAt(index: number): Quote {
  const [text, author, source] = LIST[index % LIST.length]!;
  return { text, author, source };
}

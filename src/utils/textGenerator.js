// Standard word lists for typing practice

export const english200 = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", 
  "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", 
  "all", "would", "there", "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", 
  "make", "can", "like", "time", "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", 
  "could", "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think", "also", "back", 
  "after", "use", "two", "how", "our", "work", "first", "well", "way", "even", "new", "want", "because", "any", "these", 
  "give", "day", "most", "us", "is", "are", "was", "were", "been", "has", "had", "saying", "said", "doing", "does",
  "should", "would", "might", "must", "shall", "little", "great", "every", "many", "own", "other", "such", "never", 
  "start", "another", "play", "find", "keep", "never", "always", "sometimes", "usually", "often", "seldom", "rarely", 
  "seem", "world", "state", "place", "still", "problem", "interest", "course", "system", "group", "number", "point", 
  "child", "life", "fact", "house", "business", "hand", "company", "program", "question", "work", "government", 
  "part", "number", "case", "system", "place", "end", "point", "man", "woman", "person", "group", "problem", "fact"
];

export const javascriptKeywords = [
  "const", "let", "function", "return", "import", "export", "default", "class", "constructor", "extends", "super", 
  "this", "new", "null", "undefined", "true", "false", "if", "else", "switch", "case", "break", "continue", "try", 
  "catch", "finally", "throw", "async", "await", "promise", "resolve", "reject", "then", "catch", "map", "filter", 
  "reduce", "forEach", "find", "some", "every", "console.log", "document.getElementById", "window.addEventListener", 
  "useState", "useEffect", "useRef", "useMemo", "useCallback", "useContext", "createContext", "next", "response", 
  "request", "json", "status", "headers", "method", "fetch", "axios", "query", "params", "body", "middleware"
];

export const motivationalQuotes = [
  "Choose a job you love, and you will never have to work a day in your life.",
  "Our greatest weakness lies in giving up. The most certain way to succeed is always to try just one more time.",
  "Keep your face always toward the sunshine—and shadows will fall behind you.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Believe you can and you're halfway there.",
  "You do not find the happy life. You make it.",
  "In the middle of every difficulty lies opportunity.",
  "Try to be a rainbow in someone's cloud.",
  "The only limit to our realization of tomorrow will be our doubts of today.",
  "Do what you can, with what you have, where you are."
];

// Helper to generate a random string of words
export function generateRandomWords(count = 50, wordList = english200) {
  const generated = [];
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * wordList.length);
    generated.push(wordList[randomIndex]);
  }
  return generated.join(" ");
}

// Helper to get a random quote
export function getRandomQuote() {
  const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
  return motivationalQuotes[randomIndex];
}

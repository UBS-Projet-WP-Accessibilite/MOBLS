const MAX_HEURISTIC_WORD_LENGTH = 96;
const LETTER_PATTERN = '[A-Za-zÀ-ÖØ-öø-ÿ]';

// Kept as a small compatibility export for consumers that previously inspected
// the syllabification configuration. It intentionally contains no word data.
export const FRENCH_HYPHENATION_DATA = Object.freeze({
  strategy: 'bounded-french-heuristic',
  maxWordLength: MAX_HEURISTIC_WORD_LENGTH,
});

function foldFrenchCharacter(character){
  const lower = character.toLowerCase();
  const groups = {
    a: 'aàâäáãåæ',
    e: 'eéèêë',
    i: 'iîïíì',
    o: 'oôöóòõœ',
    u: 'uùûüú',
    y: 'yÿ',
    c: 'cç',
  };
  for(const folded in groups){
    if(groups[folded].includes(lower)){ return folded; }
  }
  return lower;
}

function isCombiningMark(character){
  const code = character.charCodeAt(0);
  return code >= 0x0300 && code <= 0x036f;
}

function isFrenchVowel(character){
  return 'aeiouy'.includes(foldFrenchCharacter(character));
}

function significantCharacterBefore(characters, index){
  for(let i = index; i >= 0; i--){
    if(!isCombiningMark(characters[i])){ return characters[i]; }
  }
  return '';
}

function findFrenchVowelNuclei(characters){
  const nuclei = [];
  let index = 0;
  while(index < characters.length){
    if(!isFrenchVowel(characters[index])){ index++; continue; }
    const start = index;
    index++;
    while(index < characters.length){
      if(isCombiningMark(characters[index])){ index++; continue; }
      if(!isFrenchVowel(characters[index])){ break; }
      index++;
    }
    nuclei.push({ start, end: index });
  }
  return nuclei;
}

function chooseFrenchBoundary(characters, leftNucleus, rightNucleus){
  const consonants = [];
  for(let i = leftNucleus.end; i < rightNucleus.start; i++){
    if(!isCombiningMark(characters[i])){ consonants.push(i); }
  }
  if(!consonants.length){ return -1; }

  const previousVowel = foldFrenchCharacter(significantCharacterBefore(characters, leftNucleus.end - 1));
  const foldedCluster = consonants.map(index => foldFrenchCharacter(characters[index])).join('');
  if(previousVowel === 'i' && /^ll/.test(foldedCluster)){ return -1; }
  if(consonants.length === 1){ return consonants[0]; }

  const last = foldedCluster.slice(-1);
  const beforeLast = foldedCluster.slice(-2, -1);
  if(last === beforeLast){ return consonants[consonants.length - 1]; }
  if(['ch', 'ph', 'th', 'gn'].includes(`${beforeLast}${last}`)){
    return consonants[consonants.length - 2];
  }
  if((last === 'l' || last === 'r') && !'lr'.includes(beforeLast)){
    return consonants[consonants.length - 2];
  }
  return consonants[consonants.length - 1];
}

function foldFrenchText(text){
  let result = '';
  for(const character of text){
    if(!isCombiningMark(character)){ result += foldFrenchCharacter(character); }
  }
  return result;
}

function mergeFrenchTerminalMuteE(syllables){
  if(!Array.isArray(syllables) || syllables.length < 2){ return syllables; }
  const terminal = foldFrenchText(syllables[syllables.length - 1]);
  if(terminal === 'e' || terminal === 'es' || terminal === 'ent' || /^[^aeiouy]+e(?:s)?$/.test(terminal)){
    syllables[syllables.length - 2] += syllables.pop();
  }
  return syllables;
}

export function syllabifyReadingGuideWord(word){
  if(typeof word !== 'string' || word.length < 4 || word.length > MAX_HEURISTIC_WORD_LENGTH || word.includes('\u00AD')){
    return word;
  }
  const characters = Array.from(word);
  const nuclei = findFrenchVowelNuclei(characters);
  if(nuclei.length < 2){ return word; }

  const boundaries = [];
  for(let i = 0; i < nuclei.length - 1; i++){
    const boundary = chooseFrenchBoundary(characters, nuclei[i], nuclei[i + 1]);
    if(boundary > 0 && boundary < characters.length){ boundaries.push(boundary); }
  }
  if(!boundaries.length){ return word; }

  const syllables = [];
  let start = 0;
  for(const boundary of boundaries){
    if(boundary > start){ syllables.push(characters.slice(start, boundary).join('')); start = boundary; }
  }
  syllables.push(characters.slice(start).join(''));
  mergeFrenchTerminalMuteE(syllables);
  if(syllables.length > 1 && Array.from(syllables[0]).filter(character => !isCombiningMark(character)).length === 1){
    const accentedInitial = /^[À-ÖØ-öø-ÿ]/.test(syllables[0]) || Array.from(syllables[0]).some(isCombiningMark);
    if(accentedInitial){
      const firstSyllable = syllables.shift();
      syllables[0] = firstSyllable + syllables[0];
    }
  }
  return syllables.join('·');
}

export function insertReadingGuideMiddots(text){
  if(typeof text !== 'string' || !text.trim()){ return text; }
  const wordRegex = new RegExp(`(${LETTER_PATTERN}${LETTER_PATTERN.replace(']', '\\u0300-\\u036f]')}{3,})`, 'g');
  return text.replace(wordRegex, match => syllabifyReadingGuideWord(match));
}

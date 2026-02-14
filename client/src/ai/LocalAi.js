// simple keyword-based predictor for frontend quick estimate
export function localPredictPriority(description){
  if(!description) return 10;
  const words = description.toLowerCase().split(/\W+/);
  const keywords = {
    "accident":5,"fire":5,"injury":5,"flood":5,"collapse":5,"gas":5,
    "leak":4,"broken":4,"damage":4,"danger":4,
    "garbage":3,"smell":3,"dirty":3,"pollution":3,
    "streetlight":2,"pothole":2,"water":2
  };
  let score = 10;
  words.forEach(w => { if(keywords[w]) score = Math.max(score, keywords[w]*20); });
  return score; // 0-100
}

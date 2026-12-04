// ----------- PLACEHOLDER PROMPT --------------
// for now every turn shows the same prompt
function getPrompt(room) {
    return "Type 1 (correct) or 2 (wrong) - placeholder";
  }
  
  // ----------- PLACEHOLDER ANSWER CHECK --------------
  // for now "1" is a correct and anything else is considered a wrong answer
  function isCorrectAnswer(answer, room) {
    return answer === "1";
  }
  
  module.exports = {
    getPrompt,
    isCorrectAnswer,
  };
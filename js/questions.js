// =============================================================
//  SmartBuddies QUESTIONS
//
//  Each question looks like this:
//
//    {
//      question: "What is 2 + 3?",
//      choices: ["4", "5", "6", "7"],
//      answer: "5",                         <- must match one choice exactly
//      hint: "Count 2 fingers, then 3 more!",  <- Mark Robot says this
//      image: "images/my-picture.png",       <- optional, delete if no picture
//    },
//
//  Don't forget the comma after each question's closing } !
//
//  The questions below are just EXAMPLES so the site can be tested.
//  Swap them for real ones whenever you're ready.
// =============================================================

const QUESTIONS = {
  year1: {
    maths: [
      {
        question: "What is 2 + 3?",
        choices: ["4", "5", "6", "7"],
        answer: "5",
        hint: "Hold up 2 fingers, then 3 more. How many is that?",
      },
      {
        question: "How many sides does this shape have?",
        choices: ["2", "3", "4", "5"],
        answer: "3",
        hint: "Touch each straight side with your finger and count.",
        image: "images/example-triangle.svg",
      },
    ],
    science: [
      {
        question: "Which of these is a living thing?",
        choices: ["Rock", "Cat", "Chair", "Spoon"],
        answer: "Cat",
        hint: "Living things eat, grow and breathe.",
      },
    ],
  },

  year2: {
    maths: [
      {
        question: "What is 10 - 4?",
        choices: ["5", "6", "7", "14"],
        answer: "6",
        hint: "Start at 10 and count back 4.",
      },
    ],
    science: [
      {
        question: "What do plants need to grow?",
        choices: ["Water and light", "Sweets", "Toys", "Nothing"],
        answer: "Water and light",
        hint: "Think about what you give a plant on a windowsill.",
      },
    ],
  },

  year3: {
    maths: [
      {
        question: "What is 3 x 4?",
        choices: ["7", "10", "12", "14"],
        answer: "12",
        hint: "Count in 4s three times: 4, 8, ...",
      },
    ],
    science: [
      {
        question: "Which of these is magnetic?",
        choices: ["Iron nail", "Wooden spoon", "Plastic cup", "Paper"],
        answer: "Iron nail",
        hint: "Magnets stick to some metals.",
      },
    ],
  },

  // Years 4, 5 and 6 have no questions yet, so the site says "coming soon".
  year4: { maths: [], science: [] },
  year5: { maths: [], science: [] },
  year6: { maths: [], science: [] },
};

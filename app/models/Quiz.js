import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },

    options: {
      type: [String],
      required: true,
      validate: {
        validator: (options) =>
          options.length >= 2 && options.length <= 6,
        message: "Questions must have between 2 and 6 options.",
      },
    },

    answer: {
      type: Number,
      default: null,
      min: 0,
    },

    explanation: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    collectionName: {
      type: String,
      required: true,
      trim: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    color: {
      type: String,
      default: "#A1A1AA",
    },

    icon: {
      type: String,
      default: "BookOpen",
    },

    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (questions) => questions.length > 0,
        message: "A quiz must contain at least one question.",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Quiz =
  mongoose.models.Quiz || mongoose.model("Quiz", quizSchema);

export default Quiz;

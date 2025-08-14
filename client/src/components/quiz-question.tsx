import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type QuizQuestionProps = {
  question: {
    id: number;
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    difficulty: string;
  };
  selectedAnswer?: string;
  onAnswerSelect: (answer: string) => void;
  questionNumber: number;
};

export default function QuizQuestion({ 
  question, 
  selectedAnswer, 
  onAnswerSelect, 
  questionNumber 
}: QuizQuestionProps) {
  const options = [
    { key: 'a', text: question.optionA },
    { key: 'b', text: question.optionB },
    { key: 'c', text: question.optionC },
    { key: 'd', text: question.optionD },
  ];

  return (
    <Card>
      <CardContent className="p-8">
        <div className="flex items-start justify-between mb-6">
          <h2 data-testid={`question-title-${questionNumber}`} className="text-2xl font-bold text-gray-900">
            Question {questionNumber}
          </h2>
          <Badge variant="outline" className="capitalize">
            {question.difficulty}
          </Badge>
        </div>
        
        <div className="mb-8">
          <p data-testid={`question-text-${questionNumber}`} className="text-lg text-gray-800 leading-relaxed">
            {question.question}
          </p>
        </div>
        
        <div className="space-y-4">
          {options.map((option) => (
            <label 
              key={option.key}
              data-testid={`option-${option.key}-${questionNumber}`}
              className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedAnswer === option.key
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <input 
                type="radio" 
                name={`question-${question.id}`}
                value={option.key}
                checked={selectedAnswer === option.key}
                onChange={() => onAnswerSelect(option.key)}
                className="mt-1 mr-4 text-primary focus:ring-primary"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-gray-900 font-medium">{option.key.toUpperCase()}.</span>
                </div>
                <span className="text-gray-800">{option.text}</span>
              </div>
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

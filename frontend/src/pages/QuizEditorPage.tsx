import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useQuiz, useCategories, useCreateQuiz, useUpdateQuiz } from '@/hooks/use-quizzes';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { QuizDifficulty, QuestionType } from '@/types';
import type { CreateQuizDto, UpdateQuizDto, OptionDto, QuestionDto } from '@/types';

const getDefaultOptions = (type: QuestionType): OptionDto[] => {
  if (type === 'TRUE_FALSE') {
    return [
      { optionText: 'True', displayOrder: 0, isCorrect: false },
      { optionText: 'False', displayOrder: 1, isCorrect: false },
    ];
  }
  return [
    { optionText: '', displayOrder: 0, isCorrect: false },
    { optionText: '', displayOrder: 1, isCorrect: false },
    { optionText: '', displayOrder: 2, isCorrect: false },
    { optionText: '', displayOrder: 3, isCorrect: false },
  ];
};

const defaultQuestion = (): QuestionDto => ({
  questionText: '',
  questionType: QuestionType.SINGLE_CHOICE,
  points: 1,
  options: getDefaultOptions(QuestionType.SINGLE_CHOICE),
});

export function QuizEditorPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const quizId = id ? parseInt(id) : null;
  const { data: quiz, isLoading: isQuizLoading } = useQuiz(quizId || 0);
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const createMutation = useCreateQuiz();
  const updateMutation = useUpdateQuiz();
  const [isSaving, setIsSaving] = useState(false);

  const [quizData, setQuizData] = useState<Omit<CreateQuizDto, 'questions'> & { questions: QuestionDto[] }>({
    title: '',
    description: '',
    categoryId: 0,
    difficulty: QuizDifficulty.MEDIUM,
    timeLimitMinutes: 5,
        questions: [defaultQuestion()],
  });

  useEffect(() => {
    if (isEdit && quiz) {
      setQuizData({
        title: quiz.title,
        description: quiz.description || '',
        categoryId: quiz.category?.id || 0,
        difficulty: quiz.difficulty,
        timeLimitMinutes: quiz.timeLimitMinutes,
        questions: quiz.questions.map(q => ({
          questionText: q.questionText,
          questionType: q.questionType,
          questionImage: q.questionImage ?? undefined,
          points: q.points,
          options: q.options.map(o => ({
            optionText: o.optionText,
            displayOrder: o.displayOrder,
            isCorrect: o.isCorrect || false,
          })),
        })),
      });
    }
  }, [isEdit, quiz]);

  const handleChange = (field: keyof Omit<CreateQuizDto, 'questions'>, value: any) => {
    setQuizData(prev => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (index: number, field: keyof QuestionDto, value: any) => {
    setQuizData(prev => {
      const newQuestions = [...prev.questions];
      if (field === 'questionType') {
        newQuestions[index] = { 
          ...newQuestions[index], 
          [field]: value,
          options: getDefaultOptions(value as QuestionType)
        };
      } else {
        newQuestions[index] = { ...newQuestions[index], [field]: value };
      }
      return { ...prev, questions: newQuestions };
    });
  };

  const handleOptionChange = (questionIndex: number, optionIndex: number, field: keyof OptionDto, value: any) => {
    setQuizData(prev => {
      const newQuestions = [...prev.questions];
      const question = newQuestions[questionIndex];
      let newOptions = [...question.options];
      
      if (field === 'isCorrect' && question.questionType === 'SINGLE_CHOICE') {
        // For single choice, only one correct answer allowed
        newOptions = newOptions.map((opt, idx) => ({
          ...opt,
          isCorrect: idx === optionIndex ? value : false
        }));
      } else if (field === 'isCorrect' && question.questionType === 'TRUE_FALSE') {
        // For true/false, only one correct answer allowed
        newOptions = newOptions.map((opt, idx) => ({
          ...opt,
          isCorrect: idx === optionIndex ? value : false
        }));
      } else {
        newOptions[optionIndex] = { ...newOptions[optionIndex], [field]: value };
      }
      
      newQuestions[questionIndex] = { ...question, options: newOptions };
      return { ...prev, questions: newQuestions };
    });
  };

  const addQuestion = () => {
    setQuizData(prev => ({
      ...prev,
      questions: [...prev.questions, defaultQuestion()],
    }));
  };

  const removeQuestion = (index: number) => {
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!quizData.title.trim()) {
      toast.error('Please enter a quiz title');
      return;
    }
    if (!quizData.categoryId) {
      toast.error('Please select a category');
      return;
    }
    if (quizData.questions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }
    for (let i = 0; i < quizData.questions.length; i++) {
      const q = quizData.questions[i];
      if (!q.questionText.trim()) {
        toast.error(`Please enter question ${i + 1}`);
        return;
      }
      
      // Minimum options check
      if (q.questionType === 'TRUE_FALSE') {
        if (q.options.length < 2) {
          toast.error(`Question ${i + 1} must have at least 2 options`);
          return;
        }
      } else {
        // Count non-empty options for SINGLE/MULTI
        const nonEmptyOptions = q.options.filter(o => o.optionText.trim());
        if (nonEmptyOptions.length < 2) {
          toast.error(`Question ${i + 1} must have at least 2 non-empty options`);
          return;
        }
      }

      const hasCorrectAnswer = q.options.some(o => o.isCorrect);
      if (!hasCorrectAnswer) {
        toast.error(`Please select at least one correct answer for question ${i + 1}`);
        return;
      }
      
      // Only require text for non-empty, non-TRUE_FALSE options
      if (q.questionType !== 'TRUE_FALSE') {
        for (let j = 0; j < q.options.length; j++) {
          const option = q.options[j];
          if (option.optionText.trim() === '' && option.isCorrect) {
            toast.error(`Correct option ${j + 1} for question ${i + 1} cannot be empty`);
            return;
          }
        }
      }
    }

    // Prepare questions by filtering empty options (for non-TRUE_FALSE) and preserving display order
    const prepareQuestions = (questions: QuestionDto[]): QuestionDto[] => {
      return questions.map(q => {
        let filteredOptions: OptionDto[];
        if (q.questionType === 'TRUE_FALSE') {
          filteredOptions = q.options;
        } else {
          // Filter out empty options, then reassign displayOrder
          filteredOptions = q.options
            .filter(o => o.optionText.trim())
            .map((o, idx) => ({ ...o, displayOrder: idx }));
        }
        return { ...q, options: filteredOptions };
      });
    };

    const preparedQuestions = prepareQuestions(quizData.questions);

    setIsSaving(true);
    try {
      if (isEdit && quizId) {
        const updateData: UpdateQuizDto = {
          title: quizData.title,
          description: quizData.description,
          categoryId: quizData.categoryId,
          difficulty: quizData.difficulty,
          timeLimitMinutes: quizData.timeLimitMinutes,
          questions: preparedQuestions,
        };
        await updateMutation.mutateAsync({ id: quizId, quizData: updateData });
        toast.success('Quiz updated successfully!');
      } else {
        const createData: CreateQuizDto = { ...quizData, questions: preparedQuestions };
        const newQuiz = await createMutation.mutateAsync(createData);
        toast.success('Quiz created successfully!');
        navigate(`/edit-quiz/${newQuiz.id}`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to save quiz');
    } finally {
      setIsSaving(false);
    }
  };

  if (isEdit && isQuizLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-24 w-full mb-8" />
        </div>
      </MainLayout>
    );
  }

  if (isEdit && !quiz) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-white mb-8">Quiz Not Found</h1>
          <Button onClick={() => navigate('/my-quizzes')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Quizzes
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => navigate('/my-quizzes')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Quizzes
          </Button>
          <h1 className="text-3xl font-bold text-white">
            {isEdit ? 'Edit Quiz' : 'Create New Quiz'}
          </h1>
        </div>

        <Card className="bg-gray-800 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Quiz Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Label htmlFor="title" className="text-gray-300">Title *</Label>
              <Input
                id="title"
                value={quizData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Enter quiz title"
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description" className="text-gray-300">Description</Label>
              <textarea
                id="description"
                value={quizData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Enter quiz description"
                className="mt-1 bg-gray-700 border-gray-600 text-white w-full rounded-md px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="category" className="text-gray-300">Category *</Label>
              {isCategoriesLoading ? (
                <Skeleton className="h-10 w-full mt-1" />
              ) : (
                <select
                  id="category"
                  value={quizData.categoryId.toString()}
                  onChange={(e) => handleChange('categoryId', parseInt(e.target.value))}
                  className="mt-1 bg-gray-700 border-gray-600 text-white w-full rounded-md px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>Select category</option>
                  {categories?.map(category => (
                    <option key={category.id} value={category.id.toString()}>
                      {category.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <Label htmlFor="difficulty" className="text-gray-300">Difficulty *</Label>
              <select
                id="difficulty"
                value={quizData.difficulty}
                onChange={(e) => handleChange('difficulty', e.target.value as QuizDifficulty)}
                className="mt-1 bg-gray-700 border-gray-600 text-white w-full rounded-md px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
            <div>
              <Label htmlFor="timeLimit" className="text-gray-300">Time Limit (minutes) *</Label>
              <Input
                id="timeLimit"
                type="number"
                min="0"
                value={quizData.timeLimitMinutes}
                onChange={(e) => handleChange('timeLimitMinutes', parseInt(e.target.value) || 0)}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
          </CardContent>
        </Card>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">Questions</h2>
            <Button onClick={addQuestion}>
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>

          {quizData.questions.map((question, qIndex) => (
            <Card key={qIndex} className="bg-gray-800 border-gray-700 mb-4">
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle className="text-white">Question {qIndex + 1}</CardTitle>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeQuestion(qIndex)}
                  disabled={quizData.questions.length === 1}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-300">Question Text *</Label>
                  <textarea
                    value={question.questionText}
                    onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                    placeholder="Enter question text"
                    className="mt-1 bg-gray-700 border-gray-600 text-white w-full rounded-md px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Question Type</Label>
                    <select
                      value={question.questionType}
                      onChange={(e) => handleQuestionChange(qIndex, 'questionType', e.target.value as QuestionType)}
                      className="mt-1 bg-gray-700 border-gray-600 text-white w-full rounded-md px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="SINGLE_CHOICE">Single Choice</option>
                      <option value="MULTI_SELECT">Multiple Select</option>
                      <option value="TRUE_FALSE">True/False</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-gray-300">Points</Label>
                    <Input
                      type="number"
                      min="1"
                      value={question.points}
                      onChange={(e) => handleQuestionChange(qIndex, 'points', parseInt(e.target.value) || 1)}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-gray-300 mb-2 block">Options *</Label>
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-3">
                        <Input
                          type="checkbox"
                          className="h-5 w-5 rounded"
                          checked={option.isCorrect}
                          onChange={(e) => handleOptionChange(qIndex, oIndex, 'isCorrect', e.target.checked)}
                        />
                        <Input
                          value={option.optionText}
                          onChange={(e) => handleOptionChange(qIndex, oIndex, 'optionText', e.target.value)}
                          placeholder={`Option ${oIndex + 1}`}
                          className="bg-gray-700 border-gray-600 text-white flex-1"
                        />
                        <Badge className={option.isCorrect ? 'bg-green-500' : 'bg-gray-600'}>
                          {option.isCorrect ? 'Correct' : 'Incorrect'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end gap-4">
          <Button variant="ghost" onClick={() => navigate('/my-quizzes')}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Quiz'}
          </Button>
        </div>
      </div>
    </MainLayout>
  );
}
# Learning Path Generator 🎯

A comprehensive web application that generates personalized learning roadmaps using AI-powered recommendations. Built with Next.js, TypeScript, and TailwindCSS, this tool helps learners create customized educational journeys based on their skill level, learning style, and time commitment.

![Learning Path Generator Demo](docs/demo-screenshot.png)

## 🌟 Features

### Core Functionality
- **AI-Powered Path Generation**: Creates personalized learning paths based on user preferences
- **Smart Progress Tracking**: Monitors learning progress with detailed analytics
- **Intelligent Recommendations**: Suggests next steps, resources, and skills to develop
- **Multiple Learning Styles**: Adapts content for visual, auditory, kinesthetic, and reading learners
- **Flexible Time Commitments**: Accommodates casual, moderate, and intensive learning schedules

### User Experience
- **Interactive Dashboard**: Comprehensive overview of learning progress and recommendations
- **Real-time Analytics**: Visual charts showing learning streaks, completion rates, and time spent
- **Resource Management**: Organize and track various learning materials (videos, articles, projects, etc.)
- **Goal Setting**: Define specific learning objectives and track progress toward them
- **Responsive Design**: Works seamlessly across desktop and mobile devices

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **React Hooks**: Custom hooks for state management and data persistence
- **Local Storage**: Persistent user preferences and progress tracking
- **Modular Architecture**: Clean, maintainable code structure
- **Component Library**: Reusable UI components with consistent design

## 🚀 Getting Started

### Prerequisites
- Node.js 18.0 or later
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/learning-path-generator.git
   cd learning-path-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

### Building for Production

```bash
npm run build
npm run start
```

## 📖 Usage Guide

### Creating Your First Learning Path

1. **Set up your preferences** (first-time users)
   - Choose your learning style (visual, auditory, kinesthetic, reading)
   - Set your time commitment (casual, moderate, intensive)
   - Add topics of interest

2. **Generate a learning path**
   - Click "New Path" in the dashboard
   - Enter the topic you want to learn
   - Specify your current and target skill levels
   - Add specific goals and existing knowledge
   - Select preferred resource types

3. **Start learning**
   - Review the generated modules and resources
   - Click "Start Path" to begin tracking progress
   - Complete resources and mark modules as finished

### Understanding the Dashboard

#### My Learning Paths Tab
- View all active and completed learning paths
- See progress percentages and time spent
- Access individual modules and resources
- Resume interrupted learning sessions

#### Analytics Tab
- **Key Metrics**: Total learning time, paths completed, completion rates, learning streak
- **Weekly Progress**: Visual chart of daily learning activity
- **Monthly Stats**: Summary of current month's learning achievements
- **Learning Interests**: Most frequently studied topics

#### Recommendations Tab
- **Personalized Suggestions**: AI-generated recommendations based on your progress
- **Learning Paths**: New topics to explore based on your interests
- **Modules**: Next steps in your current learning journey
- **Resources**: Specific materials tailored to your learning style
- **Skills**: Areas for improvement or expansion

## 🏗️ Project Structure

```
learning-path-generator/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.tsx         # Root layout component
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── Dashboard.tsx      # Main dashboard component
│   │   ├── PathGeneratorForm.tsx
│   │   ├── AnalyticsDashboard.tsx
│   │   ├── RecommendationsPanel.tsx
│   │   └── LearningPathCard.tsx
│   ├── hooks/                 # Custom React hooks
│   │   └── index.ts           # All custom hooks
│   ├── lib/                   # Core business logic
│   │   ├── pathGenerator.ts   # Learning path generation
│   │   ├── progressTracker.ts # Progress tracking utilities
│   │   └── recommendationEngine.ts # AI recommendations
│   └── types/                 # TypeScript type definitions
│       └── index.ts           # All type interfaces
├── __tests__/                 # Test files
│   ├── core.test.ts          # Core functionality tests
│   └── setup.ts              # Test configuration
├── docs/                      # Documentation assets
├── public/                    # Static assets
└── package.json
```

## 🧠 AI Integration & Context-Aware Features

### Learning Path Generation Algorithm
The application uses sophisticated algorithms to create personalized learning paths:

- **Skill Assessment**: Analyzes current vs. target skill levels to determine learning gaps
- **Style Adaptation**: Prioritizes resources based on learning style preferences
- **Time Optimization**: Adjusts pace and depth based on available time commitment
- **Knowledge Building**: Sequences modules to build upon existing knowledge

### Recommendation Engine
The AI-powered recommendation system considers:
- **Learning History**: Past completed paths and modules
- **Progress Patterns**: Learning speed and preferred resource types
- **Interest Analysis**: Topics with highest engagement and completion rates
- **Skill Gap Detection**: Areas needing improvement or natural progression

### Context-Aware Prompting
When integrated with AI services, the application provides rich context:
- User learning preferences and history
- Current progress and performance metrics
- Specific learning goals and objectives
- Resource effectiveness for the individual user

## 🛠️ Technologies Used

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe JavaScript development
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Modern icon library

### State Management
- **React Hooks**: useState, useEffect, useMemo, useCallback
- **Custom Hooks**: Specialized hooks for learning path management
- **Local Storage**: Persistent data storage

### Development Tools
- **ESLint**: Code linting and style enforcement
- **TypeScript Compiler**: Type checking and compilation
- **Jest**: Testing framework (configured)
- **Testing Library**: React component testing utilities

## 📋 API Reference

### Core Classes

#### LearningPathGenerator
```typescript
class LearningPathGenerator {
  static async generatePath(request: GenerationRequest): Promise<GenerationResponse>
}
```

#### ProgressTracker
```typescript
class ProgressTracker {
  static initializeProgress(userId: string, learningPath: LearningPath): UserProgress
  static updateModuleProgress(userProgress: UserProgress, moduleId: string, updates: Partial<ModuleProgress>): UserProgress
  static completeResource(userProgress: UserProgress, moduleId: string, resourceId: string, timeSpent?: number): UserProgress
  static generateAnalytics(userProgresses: UserProgress[], learningPaths: LearningPath[]): Analytics
}
```

#### RecommendationEngine
```typescript
class RecommendationEngine {
  static generateRecommendations(
    userProgress: UserProgress[],
    learningPaths: LearningPath[],
    userPreferences: UserPreferences,
    analytics: Analytics
  ): Recommendation[]
}
```

### Custom Hooks

#### useLearningPaths
```typescript
const {
  learningPaths,
  isLoading,
  error,
  generatePath,
  removePath
} = useLearningPaths();
```

#### useUserProgress
```typescript
const {
  userProgress,
  analytics,
  startLearningPath,
  updateModuleProgress,
  completeResource
} = useUserProgress(learningPaths);
```

#### useRecommendations
```typescript
const {
  recommendations,
  isLoading
} = useRecommendations(userProgress, learningPaths, userPreferences, analytics);
```

## 🧪 Testing

The application includes comprehensive test coverage for core functionality:

```bash
# Run tests (when Jest is properly configured)
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage Areas
- Learning path generation logic
- Progress tracking calculations
- Recommendation algorithms
- UI component behavior
- Data persistence and retrieval

## 🎨 Design System

### Color Palette
- **Primary**: Blue (blue-600, blue-50)
- **Success**: Green (green-600, green-50)
- **Warning**: Yellow (yellow-600, yellow-50)
- **Error**: Red (red-600, red-50)
- **Info**: Purple (purple-600, purple-50)
- **Neutral**: Gray (gray-50 to gray-900)

### Typography
- **Headers**: Font weights 600-700, various sizes
- **Body**: Font weight 400, readable line heights
- **Monospace**: Code and technical content

### Component Patterns
- **Cards**: Rounded corners, subtle shadows, hover states
- **Buttons**: Consistent sizing, clear hierarchy, accessible colors
- **Forms**: Proper labeling, validation states, user-friendly inputs
- **Navigation**: Clear visual hierarchy, active states

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker
```bash
# Build image
docker build -t learning-path-generator .

# Run container
docker run -p 3000:3000 learning-path-generator
```

### Manual Deployment
```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Style
- Follow TypeScript best practices
- Use meaningful component and variable names
- Add JSDoc comments for functions and classes
- Maintain consistent formatting with Prettier
- Ensure all tests pass before submitting

## 📝 Notes on AI Usage

This project demonstrates effective AI-assisted development practices:

### AI Tools Used
- **Code Generation**: AI helped scaffold components, hooks, and utility functions
- **Documentation**: AI assisted in creating comprehensive README and code comments
- **Type Definitions**: AI helped design TypeScript interfaces and type safety
- **Testing Strategy**: AI provided testing patterns and mock implementations

### AI-Human Collaboration
- **Planning & Architecture**: Human-driven design with AI implementation support
- **Problem Solving**: AI provided multiple solution approaches for complex logic
- **Code Review**: AI helped identify potential issues and improvements
- **Documentation**: AI enhanced clarity and completeness of documentation

### Lessons Learned
- AI excels at generating boilerplate and repetitive code patterns
- Human oversight is crucial for architectural decisions and user experience
- AI-generated code benefits from human review and refactoring
- Combining AI assistance with domain expertise produces high-quality results

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team**: For the excellent React framework
- **Tailwind CSS**: For the utility-first CSS framework
- **Lucide**: For the beautiful icon library
- **TypeScript Team**: For making JavaScript development more robust
- **Vercel**: For seamless deployment and hosting solutions

## 📞 Support

If you have questions or need help:

1. Check the [Issues](https://github.com/yourusername/learning-path-generator/issues) page
2. Create a new issue with detailed description
3. Join our [Discussions](https://github.com/yourusername/learning-path-generator/discussions) for community support

---

**Happy Learning!** 🎓✨

export const exampleQuestions = {
  "Multiple Choice (MCQ)": `{
    "type": "Multiple Choice (MCQ)",
    "question": "What is the capital of France?",
    "options": ["A) London", "B) Paris", "C) Berlin", "D) Madrid"],
    "answer": "B) Paris",
    "score": 5,
    "instructions": "Select the correct answer from the options provided."
  }`,
  "True/False": `{
    "type": "True/False",
    "question": "The Earth is flat.",
    "options": ["A. True", "B. False"],
    "answer": "B. False",
    "score": 2,
    "instructions": "Mark whether the statement is true or false."
  }`,
  "Essay Questions": `{
    "type": "Essay Questions",
    "question": "Discuss the causes and effects of climate change.",
    "options": ["500 words",
      ["Greenhouse gases", "Rising temperatures", "Policy solutions"]
    ],
    "score": 20,
    "instructions": "Write a comprehensive essay covering all key points."
  }`,
  "Short Answers": `{
    "type": "Short Answers",
    "question": "Define photosynthesis in one sentence.",
    "answer": "Photosynthesis is the process by which plants convert sunlight into energy.",
    "maxWords": 50,
    "score": 5,
    "instructions": "Answer concisely within the word limit."
  }`,
  "Fill in the Blanks": `{
    "type": "Fill in the Blanks",
    "question": "The ____ is the powerhouse of the cell.",
    "answer": "mitochondria",
    "score": 4,
    "instructions": "Fill in the blank with the correct term."
  }`,
  "Crosswords and Puzzles": `{
    "type": "Crosswords and Puzzles",
    "question": "Complete the crossword using the clues below.",
    "options": [{
      "principle1": "PARIS",
      "principle2": "JUPITER"
    }],
    "answer": "1: PARIS, 2: JUPITER",
    "score": 10,
    "instructions": "Solve the crossword puzzle using the given clues."
  }`,
  "Interactive Simulations": `{
    "type": "Interactive Simulations",
    "question": "Adjust the angle and velocity of a projectile in this physics simulation.",
    "options": ["Students should understand how angle affects range."],
    "score": 15,
    "instructions": "Predict the landing position and explain your reasoning."
  }`,
  "Peer Review": `{
    "type": "Peer Review",
    "question": "Evaluate your peer's project proposal on strategies for improving communication between higher management and lower-level employees.",
    "options": [{
      "Clarity": "/10",
      "Accuracy": "/10",
      "Creativity": "/10",
      "Understanding of Organizational Structure": "/5",
      "Potential Impact on Organizational Culture": "/5"
    }],
    "score": 40,
    "instructions": "Focus on the practicality of the proposed strategies and the understanding of organizational structure."
  }`,
  "Case Studies": `{
    "type": "Case Studies",
    "question": "A company's sales dropped by 30% last quarter. Analyze possible causes and propose solutions.",
    "score": 25,
    "instructions": "Provide a detailed analysis with supporting evidence."
  }`,
  "Project-Based": `{
    "type": "Project-Based",
    "question": "Design a marketing campaign for a new product.",
    "options": [["Presentation slides", "500-word report"],
      ["Creativity (30%)", "Feasibility (40%)", "Clarity (30%)"]
    ],
    "score": 30,
    "instructions": "Include all specified deliverables in your submission."
  }`,
  "Matching Pairs": `{
      "type": "Matching Pairs",
      "question": "Match the countries with their capitals.",
      "options": [
          ["France", "Germany", "Italy", "Spain"],
          ["Berlin", "Madrid", "Paris", "Rome"]
      ],
      "answer": "France-Paris,Germany-Berlin,Italy-Rome,Spain-Madrid",
      "score": 10,
      "instructions": "Draw lines to connect each country with its correct capital."
  }`,
  "Image-Based Questions": `{
      "type": "Image-Based Questions",
      "question": "Analyze this historical photograph of a political event.",
      "options": ["https://example.com/image.jpg", "Black and white photo of a large crowd gathered for a political rally in the 1960s, with a prominent speaker at a podium"],
      "answer": "This photo shows the 1963 March on Washington where Martin Luther King Jr. delivered his 'I Have a Dream' speech.",
      "score": 15,
      "instructions": "Describe the event shown in the image and its historical significance."
  }`,
  "Drag & Drop": `{
      "type": "Drag & Drop",
      "question": "Drag the labels to the correct parts of the cell diagram.",
      "options": [
        {
          "Nucleus": "Control center of the cell",
          "Ribosomes": "Protein synthesis",
          "Mitochondria": "Powerhouse of the cell",
          "Cell Membrane": "Outer boundary"
        }
      ],
      "answer": "{
          "Nucleus": "zone1",
          "Mitochondria": "zone2",
          "Cell Membrane": "zone3",
          "Ribosomes": "zone4"
      }",
      "score": 15,
      "instructions": "Drag each label to its correct description."
  }`,
  "Video Response": `{
      "type": "Video Response",
      "question": "Watch the video on climate change and answer the following questions: 1. What are the main causes of climate change? 2. How can individuals help reduce their carbon footprint?",
      "options": ["https://www.youtube.com/watch?v=CSBR8fC4iIY&pp=ygUIdmxlYXJuZWQ%3D"],
      "score": 20,
      "instructions": "Provide detailed answers to both questions based on the video content."
  }`,
  "Audio Recordings": `{
      "type": "Audio Recordings",
      "question": "Listen to the audio clip about the history of jazz music and answer the following questions: 1. What are the key characteristics of jazz? 2. Name two influential jazz musicians mentioned in the clip.",
      "options": ["https://www.example.com/audio/jazz-history.mp3"],
      "score": 15,
      "instructions": "Provide detailed answers to both questions based on the audio content."
  }`,
  "Coding": `{
      "type": "Coding",
      "question": "Write a Python function that takes a list of numbers and returns their sum.",
      "score": 20,
      "instructions": "Ensure your code is well-commented and handles edge cases."
  }`,
  "Group Assignments": `{
      "type": "Group Assignments",
      "question": "Collaborate with your group to create a presentation on renewable energy sources and create a PowerPoint slide or a 5-minute video, and make sure your presentation shows criteria of teamwork, creativity, and content accuracy.",
      "options": ["Use PowerPoint slides, Video recording or images and each group member should contribute equally to the project."],
      "score": 30,
      "instructions": "Each group member should contribute equally to the project."
  }`,
  "Role Play": `{
      "type": "Role Play",
      "question": "Assume the role of a project manager and present your plan for launching a new product.",
      "options": [{
          "Project Manager": "Define project scope, Allocate resources, Manage timeline"
      }],
      "score": 25,
      "instructions": "Present your plan in a 10-minute video."
  }`,
  "VR Assignments": `{
      type: 'VR Assignments',
      question: 'Explore this virtual reality environment and complete the tasks provided.',
      options: [
        'https://www.example.com/vr-environment',
        "Identify three key features of the environment, Describe how these features can be used in real-world applications"
      ],
      score: 30,
      instructions: 'Use VR headset to navigate and complete tasks.'
  }`,
  "Annotated Texts": `{
      type: "Annotated Texts",
      question: "Read the provided text and annotate it with your thoughts on key themes and literary devices.",
      options: [
          "https://www.example.com/text/annotated-text",
          [{
            "theory": "Identity",
            "comment": "The author explores the theme of identity through the protagonist journey."
          },
          {
            "theory": "Metaphor",
            "comment": "The metaphor of the, road less traveled, symbolizes personal growth."
          }]
      ],
      score: 20,
      instructions: "Use the annotation tool to highlight and comment on key sections of the text."
  }`,
  "Debates": `{
      "type": "Debates",
      "question": "Should social media platforms ban political advertisements?",
      "options": [
          "Affirmative Position: Yes, to prevent misinformation",
          "Negative Position: No, it restricts free speech"
      ],
      "score": 25,
      "instructions": "Prepare a 5-minute argument for your assigned position, citing at least 3 credible sources. Record your debate and submit."
  }`,
  "Mind Maps": `{
      "type": "Mind Maps",
      "question": "Create a mind map showing the causes, effects, and solutions for urban traffic congestion.",
      "options": [
          "Required branches: Environmental Impact, Economic Costs, Technological Solutions"
      ],
      "score": 20,
      "instructions": "Use a digital tool (e.g., Miro or MindMeister) and submit as a PDF. Include at least 15 nodes."
  }`,
  "Data Analysis": `{
      "type": "Data Analysis",
      "question": "Analyze this dataset of COVID-19 cases (2020-2022) and identify trends in vaccination rates vs. infection rates.",
      "options": [
          "https://www.kaggle.com/datasets/covid19",
          "Tools: Excel, Python, or R"
      ],
      "score": 30,
      "instructions": "Submit a 1-page report with 2 visualizations (graphs/charts) and key insights."
  }`,
  "Interactive Diagrams": `{
      "type": "Interactive Diagrams",
      "question": "Label the human digestive system diagram and explain the function of each organ.",
      "options": [
          "https://www.biologycorner.com/diagrams/digestive-system.html"
      ],
      "answer": "Mouth (ingestion), Stomach (acid breakdown), etc.",
      "score": 15,
      "instructions": "Click on each organ to add labels and descriptions. Export as PNG."
  }`,
  "Creative Writing": `{
      "type": "Creative Writing",
      "question": "Write a 500-word short story set in a dystopian future where water is the most valuable currency.",
      "score": 20,
      "instructions": "Include: A protagonist with a moral dilemma, 3 sensory details, and dialogue."
  }`,
  "Presentations": `{
      "type": "Presentations",
      "question": "Create a 10-slide PowerPoint on renewable energy innovations (solar, wind, or geothermal).",
      "options": [
          "Slide Requirements: Title, Problem Statement, 3 Solutions, Case Study, Conclusion"
      ],
      "score": 25,
      "instructions": "Record a 5-minute narration and submit the video + slides."
  }`,
  "Reflective Journals": `{
      "type": "Reflective Journals",
      "question": "Write a 300-word reflection on what you learned from the 'Ethics in AI' workshop.",
      "score": 10,
      "instructions": "Address: Key takeaways, personal biases uncovered, and future applications."
  }`,
  "Translation Assignments": `{
      "type": "Translation Assignments",
      "question": "Translate this news article (Spanish to English) while preserving cultural nuances.",
      "options": [
          "https://www.bbc.com/mundo/noticia-123456"
      ],
      "score": 15,
      "instructions": "Highlight 3 phrases where direct translation was impossible and explain your choices."
  }`,
  "Cultural Analysis": `{
      "type": "Cultural Analysis",
      "question": "Compare gender roles in Japanese anime vs. American cartoons using 2 examples each.",
      "score": 20,
      "instructions": "Submit a 600-word analysis with screenshots as evidence."
  }`,
  "Survey-Based": `{
      "type": "Survey-Based",
      "question": "Design a 10-question survey on workplace remote/hybrid preferences and analyze responses.",
      "options": [
          "Tool: Google Forms or SurveyMonkey",
          "Audience: Collect 20+ responses"
      ],
      "score": 25,
      "instructions": "Include: 3 Likert-scale questions, 2 open-ended questions, and a summary of findings."
  }`,
  "Public Speaking": `{
      "type": "Public Speaking",
      "question": "Deliver a 3-minute persuasive speech on 'Why Libraries Still Matter in the Digital Age'.",
      "options": ["Record your speech (video) and submit the script with rhetorical devices highlighted."]
      "score": 20,
      "instructions": "Record your speech (video) and submit the script with rhetorical devices highlighted."
  }`,
  "Virtual Field Trips": `{
      "type": "Virtual Field Trips",
      "question": "Explore the Smithsonian Natural History Museum virtual tour and write about 3 exhibits.",
      "options": [
          "https://naturalhistory.si.edu/visit/virtual-tour"
      ],
      "score": 15,
      "instructions": "Describe each exhibit and its scientific significance (200 words per exhibit)."
  }`,
  "Interview Assignments": `{
      "type": "Interview Assignments",
      "question": "Interview a professional in your desired career field (e.g., software engineer, nurse).",
      "options": [
          "Required Questions: Career path, daily challenges, advice for newcomers"
      ],
      "score": 30,
      "instructions": "Submit a transcript or 5-minute video summary with timestamps."
  }`,
  "Scenario-Based Assignment": `{
      "type": "Scenario-Based Assignment",
      "question": "You’re a project manager. Your team missed a deadline. Write an email to stakeholders explaining the delay and solutions.",
      "score": 15,
      "instructions": "Use professional tone. Address: Root cause, new timeline, and preventive measures."
  }`,
  "Lab Reports": `{
      "type": "Lab Reports",
      "question": "Conduct a pH titration experiment (vinegar vs. baking soda) and document results.",
      "options": [
          "Materials: pH strips, graduated cylinder, data table template"
      ],
      "score": 25,
      "instructions": "Include: Hypothesis, procedure, data table, graph, and error analysis."
  }`,
  "Interactive Games": `{
      "type": "Interactive Games",
      "question": "Play the 'Budget Challenge' simulation (link) and achieve a 3-month balanced budget.",
      "options": [
          "https://www.budgetchallenge.org"
      ],
      "score": 20,
      "instructions": "Submit a screenshot of your final budget and a 200-word reflection on trade-offs made."
  }`,
  "Timeline Assignments": `{
      "type": "Timeline Assignments",
      "question": "Create a timeline of key events in the Women's Suffrage Movement (1848–1920).",
      "options": [
          "Tools: TimelineJS or Canva",
          "Include: 10+ events with images/dates"
      ],
      "score": 15,
      "instructions": "Export as PDF and cite 3 primary sources."
  }`
};
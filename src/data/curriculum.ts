import { LevelCurriculum, Teacher } from '../types';

export const TEACHERS: Teacher[] = [
  {
    id: 'sofia',
    name: 'Sofia',
    nameGeo: 'სოფია',
    avatarUrl: 'sofia',
    accent: 'British, slow & clear',
    bio: 'Warm and extremely patient. Explains complex things in simple Georgian first. Perfect for beginners!',
    bioGeo: 'თბილი და ძალიან მომთმენი. რთულ საკითხებს ჯერ მარტივ ქართულად განმარტავს. იდეალურია დამწყებთათვის!',
    levelRange: 'A1-1 to A2-2',
    voiceName: 'Microsoft Zira'
  },
  {
    id: 'emma',
    name: 'Emma',
    nameGeo: 'ემა',
    avatarUrl: 'emma',
    accent: 'American, natural pace',
    bio: 'Energetic and supportive. Speaks 80% English and 20% Georgian, focusing on vocabulary and active speech. Best for intermediate!',
    bioGeo: 'ენერგიული და მეგობრული. საუბრობს 80% ინგლისურად და 20% ქართულად. ორიენტირებულია ლექსიკასა და აქტიურ საუბარზე. საუკეთესოა საშუალო დონისთვის!',
    levelRange: 'B1-1 to B2-2',
    voiceName: 'Google US English'
  },
  {
    id: 'john',
    name: 'John',
    nameGeo: 'ჯონი',
    avatarUrl: 'john',
    accent: 'American Native, standard speed',
    bio: 'Native speaker with a focus on professional vocabulary, advanced idioms, and teaching you to think in English without translating in your head.',
    bioGeo: 'ნეითივ სპიკერი. ორიენტირებულია პროფესიულ ლექსიკაზე, რთულ იდიომებსა და ინგლისურად პირდაპირ აზროვნებაზე, ქართული თარგმანის გარეშე.',
    levelRange: 'C1-1 to C2-2',
    voiceName: 'Google UK English Male'
  }
];

export const CURRICULUM: LevelCurriculum[] = [
  {
    level: 'A1-1',
    name: 'Starter - Beginner 1',
    nameGeo: 'დამწყები - ნაწილი 1',
    bookTitle: 'Oxford Headway Starter',
    description: 'Learn simple greetings, basic vocabulary, and how to introduce yourself.',
    units: [
      {
        id: 1,
        title: 'Hello! I am Sofia',
        titleGeo: 'გამარჯობა! მე ვარ სოფია',
        description: 'Learn basic greetings and introducing yourself.',
        descriptionGeo: 'ისწავლეთ ძირითადი მისალმება და საკუთარი თავის წარდგენა.',
        grammarFocus: 'Verb "to be" (am/is/are), Possessive adjectives (my/your)',
        grammarFocusGeo: 'ზმნა "to be" (ყოფნა), კუთვნილებითი ნაცვალსახელები (ჩემი/შენი)',
        vocabulary: [
          { word: 'Hello', pronunciation: 'ჰელოუ', meaningGeo: 'გამარჯობა', example: 'Hello, how are you?' },
          { word: 'Name', pronunciation: 'ნეიმ', meaningGeo: 'სახელი', example: 'My name is Giorgi.' },
          { word: 'Teacher', pronunciation: 'თიჩერ', meaningGeo: 'მასწავლებელი', example: 'Sofia is my English teacher.' },
          { word: 'Student', pronunciation: 'სტიუდენტ', meaningGeo: 'სტუდენტი / მოსწავლე', example: 'I am a student.' },
          { word: 'Welcome', pronunciation: 'ველქამ', meaningGeo: 'კეთილი იყოს თქვენი მობრძანება', example: 'Welcome to our English school.' },
          { word: 'Friend', pronunciation: 'ფრენდ', meaningGeo: 'მეგობარი', example: 'This is my friend, Luka.' }
        ],
        tasks: [
          {
            question: 'Translate to English: "გამარჯობა, ჩემი სახელია გიორგი"',
            type: 'translate',
            correctAnswer: 'Hello, my name is Giorgi'
          },
          {
            question: 'Fill in the blank: "I ___ a student."',
            type: 'fill-blank',
            options: ['am', 'is', 'are'],
            correctAnswer: 'am'
          },
          {
            question: 'Fill in the blank: "What is ___ name?"',
            type: 'fill-blank',
            options: ['my', 'you', 'your'],
            correctAnswer: 'your'
          },
          {
            question: 'Rearrange the words: "is / Sofia / teacher / my"',
            type: 'sentence-reorder',
            options: ['Sofia', 'is', 'my', 'teacher'],
            correctAnswer: 'Sofia is my teacher'
          },
          {
            question: 'Repeat after me: "Hello teacher, nice to meet you!"',
            type: 'repeat-word',
            correctAnswer: 'Hello teacher nice to meet you'
          }
        ]
      },
      {
        id: 2,
        title: 'Everyday Objects',
        titleGeo: 'ყოველდღიური ნივთები',
        description: 'Learn how to describe and ask about objects around you.',
        descriptionGeo: 'ისწავლეთ თქვენს ირგვლივ არსებული ნივთების დასახელება და კითხვა.',
        grammarFocus: 'Singular/Plural nouns, This/That/These/Those, Articles a/an',
        grammarFocusGeo: 'მხოლოობითი და მრავლობითი არსებითი სახელები, This/That, არტიკლები a/an',
        vocabulary: [
          { word: 'Book', pronunciation: 'ბუქ', meaningGeo: 'წიგნი', example: 'This is my English book.' },
          { word: 'Pen', pronunciation: 'ფენ', meaningGeo: 'კალამი', example: 'Do you have a pen?' },
          { word: 'Phone', pronunciation: 'ფოუნ', meaningGeo: 'ტელეფონი', example: 'My phone is on the table.' },
          { word: 'Apple', pronunciation: 'ეფლ', meaningGeo: 'ვაშლი', example: 'I want to eat an apple.' },
          { word: 'Table', pronunciation: 'თეიბლ', meaningGeo: 'მაგიდა', example: 'The book is on the table.' },
          { word: 'Key', pronunciation: 'ქი', meaningGeo: 'გასაღები', example: 'I lost my car key.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "This is ___ apple."',
            type: 'fill-blank',
            options: ['a', 'an', 'the'],
            correctAnswer: 'an'
          },
          {
            question: 'Fill in the blank: "Those ___ my books."',
            type: 'fill-blank',
            options: ['is', 'are', 'am'],
            correctAnswer: 'are'
          },
          {
            question: 'Translate to English: "ეს არის ჩემი გასაღები"',
            type: 'translate',
            correctAnswer: 'This is my key'
          },
          {
            question: 'Rearrange the words to make a correct sentence: "phone / is / My / here"',
            type: 'sentence-reorder',
            options: ['is', 'phone', 'My', 'here'],
            correctAnswer: 'My phone is here'
          }
        ]
      }
    ]
  },
  {
    level: 'A1-2',
    name: 'Starter - Beginner 2',
    nameGeo: 'დამწყები - ნაწილი 2',
    bookTitle: 'Oxford Headway Elementary',
    description: 'Describe your family, jobs, and favorite food items.',
    units: [
      {
        id: 1,
        title: 'My Family & Job',
        titleGeo: 'ჩემი ოჯახი და პროფესია',
        description: 'Talk about your family members and what you do for a living.',
        descriptionGeo: 'ისაუბრეთ ოჯახის წევრებზე და იმაზე, თუ სად მუშაობთ.',
        grammarFocus: 'Present Simple of to be, Possessive \'s, Plural rules',
        grammarFocusGeo: 'Present Simple, კუთვნილებითი \'s, მრავლობითის წესები',
        vocabulary: [
          { word: 'Father', pronunciation: 'ფაზერ', meaningGeo: 'მამა', example: 'My father is a doctor.' },
          { word: 'Mother', pronunciation: 'მაზერ', meaningGeo: 'დედა', example: 'My mother is a teacher.' },
          { word: 'Doctor', pronunciation: 'დოქთორ', meaningGeo: 'ექიმი', example: 'He works in a hospital as a doctor.' },
          { word: 'Job', pronunciation: 'ჯობ', meaningGeo: 'სამსახური / პროფესია', example: 'What is your job?' }
        ],
        tasks: [
          {
            question: 'Translate to English: "მამაჩემი არის ექიმი"',
            type: 'translate',
            correctAnswer: 'My father is a doctor'
          },
          {
            question: 'Fill in the blank: "This is my ___ book (Giorgi)."',
            type: 'fill-blank',
            options: ['Giorgi', "Giorgi's", 'Giorgis'],
            correctAnswer: "Giorgi's"
          }
        ]
      },
      {
        id: 2,
        title: 'Food & Drinks',
        titleGeo: 'საჭმელი და სასმელი',
        description: 'Ordering food at a restaurant and expressing likes and dislikes.',
        descriptionGeo: 'საჭმლის შეკვეთა რესტორანში და თქვენი გემოვნების გამოხატვა.',
        grammarFocus: 'Countable & Uncountable nouns, Some/Any, Like/Would like',
        grammarFocusGeo: 'თვლადი და უთვლადი არსებითი სახელები, Some/Any, Like/Would like',
        vocabulary: [
          { word: 'Water', pronunciation: 'უოთერ', meaningGeo: 'წყალი', example: 'Can I have some water, please?' },
          { word: 'Coffee', pronunciation: 'ქოფი', meaningGeo: 'ყავა', example: 'I drink coffee in the morning.' },
          { word: 'Bread', pronunciation: 'ბრედ', meaningGeo: 'პური', example: 'I buy bread every day.' },
          { word: 'Delicious', pronunciation: 'დელიშეს', meaningGeo: 'გემრიელი', example: 'This Georgian khachapuri is delicious!' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "I don\'t have ___ coffee in my cup."',
            type: 'fill-blank',
            options: ['some', 'any', 'a'],
            correctAnswer: 'any'
          }
        ]
      }
    ]
  },
  {
    level: 'A2-1',
    name: 'Elementary 1',
    nameGeo: 'ელემენტარული - ნაწილი 1',
    bookTitle: 'English File Pre-Intermediate',
    description: 'Describe past events, talk about your travels and holidays.',
    units: [
      {
        id: 1,
        title: 'Holiday Memories',
        titleGeo: 'მოგონებები არდადეგებიდან',
        description: 'Talk about what you did on your last vacation.',
        descriptionGeo: 'ისაუბრეთ იმაზე, თუ როგორ გაატარეთ წინა არდადეგები.',
        grammarFocus: 'Past Simple (Regular & Irregular verbs), Ago/Last/Yesterday',
        grammarFocusGeo: 'წარსული მარტივი დრო (წესიერი და უწესო ზმნები), Ago/Last/Yesterday',
        vocabulary: [
          { word: 'Holiday', pronunciation: 'ჰოლიდეი', meaningGeo: 'არდადეგები / დღესასწაული', example: 'I went to Batumi for my holiday.' },
          { word: 'Travel', pronunciation: 'თრეველ', meaningGeo: 'მოგზაურობა', example: 'I love to travel to foreign countries.' },
          { word: 'Yesterday', pronunciation: 'იესთერდეი', meaningGeo: 'გუშინ', example: 'Yesterday I played football with friends.' },
          { word: 'Beautiful', pronunciation: 'ბიუთიფულ', meaningGeo: 'ლამაზი', example: 'The sea was so beautiful.' }
        ],
        tasks: [
          {
            question: 'What is the past tense of "go"?',
            type: 'fill-blank',
            options: ['goed', 'gone', 'went'],
            correctAnswer: 'went'
          },
          {
            question: 'Translate to English: "გუშინ ბათუმში წავედი"',
            type: 'translate',
            correctAnswer: 'I went to Batumi yesterday'
          }
        ]
      },
      {
        id: 2,
        title: 'My Town & Directions',
        titleGeo: 'ჩემი ქალაქი და მიმართულებები',
        description: 'Learn how to describe your city and give simple directions to tourists.',
        descriptionGeo: 'ისწავლეთ თქვენი ქალაქის აღწერა და ტურისტებისთვის გზის ჩვენება.',
        grammarFocus: 'There is / There are, Prepositions of place, Asking for directions',
        grammarFocusGeo: 'There is/are, ადგილის წინდებულები, გზის კითხვა',
        vocabulary: [
          { word: 'Street', pronunciation: 'სთრით', meaningGeo: 'ქუჩა', example: 'I live on Rustaveli Avenue.' },
          { word: 'Bridge', pronunciation: 'ბრიჯი', meaningGeo: 'ხიდი', example: 'The Peace Bridge is famous in Tbilisi.' },
          { word: 'Near', pronunciation: 'ნიარ', meaningGeo: 'ახლოს', example: 'The metro station is near my house.' },
          { word: 'Turn left', pronunciation: 'თერნ ლეფთ', meaningGeo: 'მარცხნივ შემოხვევა', example: 'Turn left after the supermarket.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "___ a beautiful park near my hotel."',
            type: 'fill-blank',
            options: ['There is', 'There are', 'It has'],
            correctAnswer: 'There is'
          }
        ]
      }
    ]
  },
  {
    level: 'A2-2',
    name: 'Elementary 2',
    nameGeo: 'ელემენტარული - ნაწილი 2',
    bookTitle: 'English File Elementary II',
    description: 'Shopping vocabulary, matching outfits, and discussing plans for the future.',
    units: [
      {
        id: 1,
        title: 'Shopping & Style',
        titleGeo: 'შოპინგი და სტილი',
        description: 'Describe clothing, ask for prices, and talk about size and color.',
        descriptionGeo: 'ტანსაცმლის აღწერა, ფასის კითხვა, ზომისა და ფერის გარჩევა.',
        grammarFocus: 'Present Continuous for current activities, Demonstratives',
        grammarFocusGeo: 'Present Continuous (მიმდინარე დრო), საჩვენებელი ნაცვალსახელები',
        vocabulary: [
          { word: 'Shoes', pronunciation: 'შუზ', meaningGeo: 'ფეხსაცმელი', example: 'I want to buy these black shoes.' },
          { word: 'Expensive', pronunciation: 'იქსფენსივ', meaningGeo: 'ძვირი', example: 'This jacket is too expensive for me.' },
          { word: 'Cheap', pronunciation: 'ჩიფ', meaningGeo: 'იაფი', example: 'Fruit is very cheap in Georgia during autumn.' },
          { word: 'Size', pronunciation: 'საიზ', meaningGeo: 'ზომა', example: 'What size do you wear?' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "Right now, I ___ wearing my favorite shirt."',
            type: 'fill-blank',
            options: ['am', 'is', 'are'],
            correctAnswer: 'am'
          }
        ]
      },
      {
        id: 2,
        title: 'Future Plans',
        titleGeo: 'სამომავლო გეგმები',
        description: 'Talk about your weekend intentions or next holiday destination.',
        descriptionGeo: 'ისაუბრეთ უქმეების გეგმებზე ან შემდეგ სამოგზაურო მიმართულებაზე.',
        grammarFocus: 'Be going to, Present Continuous for future arrangements',
        grammarFocusGeo: 'Be going to (აპირებ), Present Continuous მომავალი გეგმებისთვის',
        vocabulary: [
          { word: 'Tomorrow', pronunciation: 'თუმორ ოუ', meaningGeo: 'ხვალ', example: 'Tomorrow I am going to buy a new phone.' },
          { word: 'Weekend', pronunciation: 'უიქენდ', meaningGeo: 'შაბათ-კვირა', example: 'What are you doing this weekend?' },
          { word: 'Plan', pronunciation: 'ფლენ', meaningGeo: 'გეგმა', example: 'My plan is to visit Gudauri.' },
          { word: 'Next year', pronunciation: 'ნექსთ იარ', meaningGeo: 'მომავალ წელს', example: 'Next year I want to move to London.' }
        ],
        tasks: [
          {
            question: 'Translate to English: "ხვალ აპირებს ყავის დალევას (He)"',
            type: 'translate',
            correctAnswer: 'He is going to drink coffee tomorrow'
          }
        ]
      }
    ]
  },
  {
    level: 'B1-1',
    name: 'Pre-Intermediate 1',
    nameGeo: 'საშუალოზე დაბალი - ნაწილი 1',
    bookTitle: 'Cutting Edge Pre-Intermediate',
    description: 'Discuss life habits, health, and share memorable personal life experiences.',
    units: [
      {
        id: 1,
        title: 'Routines & Habits',
        titleGeo: 'რუტინა და ჩვევები',
        description: 'Contrast what you usually do with what is happening today.',
        descriptionGeo: 'შეადარეთ ის, რასაც ჩვეულებრივ აკეთებთ, იმას, რაც დღეს ხდება.',
        grammarFocus: 'Present Simple vs. Present Continuous, Adverbs of Frequency',
        grammarFocusGeo: 'Present Simple და Present Continuous შედარება, სიხშირის ზმნიზედები',
        vocabulary: [
          { word: 'Usually', pronunciation: 'იუჟუალი', meaningGeo: 'ჩვეულებრივ', example: 'I usually wake up at 8 AM.' },
          { word: 'Sometimes', pronunciation: 'სამთაიმზ', meaningGeo: 'ზოგჯერ', example: 'Sometimes I eat Georgian lobiani for dinner.' },
          { word: 'Exercise', pronunciation: 'ექსერსაიზ', meaningGeo: 'ვარჯიში', example: 'I exercise three times a week.' },
          { word: 'Healthy', pronunciation: 'ჰელთი', meaningGeo: 'ჯანსაღი', example: 'Vegetables are healthy for you.' }
        ],
        tasks: [
          {
            question: 'Rearrange: "usually / is / He / late / never"',
            type: 'sentence-reorder',
            options: ['usually', 'is', 'He', 'late', 'never'],
            correctAnswer: 'He is usually never late'
          }
        ]
      },
      {
        id: 2,
        title: 'Memorable Experiences',
        titleGeo: 'დაუვიწყარი გამოცდილებები',
        description: 'Talk about things you have done in your life without specifying exact times.',
        descriptionGeo: 'ისაუბრეთ თქვენს ცხოვრებაში მომხდარ ამბებზე კონკრეტული დროის დასახელების გარეშე.',
        grammarFocus: 'Present Perfect Simple (Experience), Ever / Never, Past Simple contrast',
        grammarFocusGeo: 'Present Perfect Simple, Ever/Never-ის გამოყენება, Past Simple-თან სხვაობა',
        vocabulary: [
          { word: 'Already', pronunciation: 'ოლრედი', meaningGeo: 'უკვე', example: 'I have already visited Batumi.' },
          { word: 'Experience', pronunciation: 'იქსფირიენს', meaningGeo: 'გამოცდილება', example: 'Riding a horse was an amazing experience.' },
          { word: 'Climb', pronunciation: 'ქლაიმბ', meaningGeo: 'ცოცვა / ასვლა', example: 'Have you ever climbed Kazbegi mountain?' },
          { word: 'Foreign', pronunciation: 'ფორინ', meaningGeo: 'უცხოური', example: 'I love tasting foreign food.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "Have you ___ eaten Georgian Khinkali?"',
            type: 'fill-blank',
            options: ['ever', 'never', 'already'],
            correctAnswer: 'ever'
          }
        ]
      }
    ]
  },
  {
    level: 'B1-2',
    name: 'Intermediate 1',
    nameGeo: 'საშუალო - ნაწილი 1',
    bookTitle: 'Cutting Edge Intermediate',
    description: 'Express your goals, talk about the environment, and describe personality types.',
    units: [
      {
        id: 1,
        title: 'Technology & Progress',
        titleGeo: 'ტექნოლოგიები და პროგრესი',
        description: 'Describe technological changes and how they affect our everyday lives.',
        descriptionGeo: 'ისაუბრეთ ტექნოლოგიურ ცვლილებებზე და იმაზე, თუ როგორ მოქმედებს ეს ჩვენს ყოველდღიურობაზე.',
        grammarFocus: 'Will vs. Be going to, Future continuous intro',
        grammarFocusGeo: 'Will და Be going to სხვაობა, მომავალი განგრძობითი დროის შესავალი',
        vocabulary: [
          { word: 'Invention', pronunciation: 'ინვენშენ', meaningGeo: 'გამოგონება', example: 'The Internet is the best invention ever.' },
          { word: 'Device', pronunciation: 'დევაის', meaningGeo: 'მოწყობილობა', example: 'I use my mobile device for learning English.' },
          { word: 'Smart', pronunciation: 'სმარტ', meaningGeo: 'ჭკვიანი / გონიერი', example: 'Smartphones have changed our world.' },
          { word: 'Improve', pronunciation: 'იმფრუვ', meaningGeo: 'გაუმჯობესება', example: 'I want to improve my speaking skills.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "I promise I ___ help you with English tomorrow."',
            type: 'fill-blank',
            options: ['will', 'am going to', 'am'],
            correctAnswer: 'will'
          }
        ]
      },
      {
        id: 2,
        title: 'Describing Personality',
        titleGeo: 'ხასიათის აღწერა',
        description: 'Learn words to accurately describe your friends and colleagues.',
        descriptionGeo: 'ისწავლეთ სიტყვები თქვენი მეგობრებისა და კოლეგების ხასიათის აღსაწერად.',
        grammarFocus: 'Relative clauses (who/which/that), Adjective order',
        grammarFocusGeo: 'მიმართებითი წინადადებები (who/which/that), ზედსართავი სახელების თანმიმდევრობა',
        vocabulary: [
          { word: 'Kind', pronunciation: 'ქაინდ', meaningGeo: 'კეთილი', example: 'Sofia is a very kind teacher.' },
          { word: 'Lazy', pronunciation: 'ლეიზი', meaningGeo: 'ზარმაცი', example: 'Sometimes I feel lazy on Sundays.' },
          { word: 'Generous', pronunciation: 'ჯენერეს', meaningGeo: 'ხელგაშლილი / გულუხვი', example: 'He is generous and always buys lunch.' },
          { word: 'Reliable', pronunciation: 'რილაიებლ', meaningGeo: 'საიმედო', example: 'My friend George is very reliable.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "This is the teacher ___ teaches me English."',
            type: 'fill-blank',
            options: ['who', 'which', 'where'],
            correctAnswer: 'who'
          }
        ]
      }
    ]
  },
  {
    level: 'B2-1',
    name: 'Intermediate 2',
    nameGeo: 'საშუალო - ნაწილი 2',
    bookTitle: 'Cambridge English Empower B2',
    description: 'Learn to discuss social trends, structure opinions, and debates.',
    units: [
      {
        id: 1,
        title: 'Modern Society',
        titleGeo: 'თანამედროვე საზოგადოება',
        description: 'Discuss current social trends, globalization, and urban lifestyle.',
        descriptionGeo: 'თანამედროვე ტენდენციების, გლობალიზაციისა და ურბანული ცხოვრების განხილვა.',
        grammarFocus: 'The Passive Voice (all tenses), Expressing agreement/disagreement',
        grammarFocusGeo: 'ვნებითი გვარი (ყველა დროში), თანხმობისა და უთანხმოების გამოხატვა',
        vocabulary: [
          { word: 'Society', pronunciation: 'სოსაიეთი', meaningGeo: 'საზოგადოება', example: 'Technology plays an immense role in modern society.' },
          { word: 'Trend', pronunciation: 'თრენდ', meaningGeo: 'ტენდენცია', example: 'Learning English online is a popular trend.' },
          { word: 'Influence', pronunciation: 'ინფლუენს', meaningGeo: 'გავლენა', example: 'Teachers have a great influence on students.' },
          { word: 'Agree', pronunciation: 'ეგრი', meaningGeo: 'თანხმობა', example: 'I completely agree with your opinion.' }
        ],
        tasks: [
          {
            question: 'Convert to passive voice: "Giorgi writes the letter."',
            type: 'translate',
            correctAnswer: 'The letter is written by Giorgi'
          }
        ]
      },
      {
        id: 2,
        title: 'Success & Achievements',
        titleGeo: 'წარმატება და მიღწევები',
        description: 'Discuss career milestones and what success means to you.',
        descriptionGeo: 'კარიერულ მიღწევებსა და წარმატების თქვენეულ ხედვაზე საუბარი.',
        grammarFocus: 'First & Second Conditional clauses, Modal verbs of ability',
        grammarFocusGeo: 'პირობითი წინადადებები (First & Second Conditionals), უნარის გამომხატველი მოდალური ზმნები',
        vocabulary: [
          { word: 'Success', pronunciation: 'საქსეს', meaningGeo: 'წარმატება', example: 'Hard work leads to success.' },
          { word: 'Goal', pronunciation: 'გოულ', meaningGeo: 'მიზანი', example: 'My primary goal is to speak English fluently.' },
          { word: 'Achieve', pronunciation: 'ეჩივ', meaningGeo: 'მიღწევა', example: 'You can achieve anything you set your mind to.' },
          { word: 'Challenge', pronunciation: 'ჩელენჯ', meaningGeo: 'გამოწვევა', example: 'Learning grammar was a challenge, but I did it.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "If I ___ more time, I would study English 3 hours a day."',
            type: 'fill-blank',
            options: ['have', 'had', 'will have'],
            correctAnswer: 'had'
          }
        ]
      }
    ]
  },
  {
    level: 'B2-2',
    name: 'Upper-Intermediate 1',
    nameGeo: 'საშუალოზე მაღალი - ნაწილი 1',
    bookTitle: 'Cambridge English Empower Upper-Int',
    description: 'Deepen your debate skills, discuss current global news, crime, and justice.',
    units: [
      {
        id: 1,
        title: 'Media & News',
        titleGeo: 'მედია და ახალი ამბები',
        description: 'Critique news headlines, discuss social media influence and fake news.',
        descriptionGeo: 'ახალი ამბების სათაურების კრიტიკა, სოციალური მედიის გავლენისა და ფეიქ ნიუსების განხილვა.',
        grammarFocus: 'Reported Speech, Say vs. Tell, Reporting verbs',
        grammarFocusGeo: 'ირიბი ნათქვამი, Say და Tell განსხვავება, გადმომცემი ზმნები',
        vocabulary: [
          { word: 'Journalist', pronunciation: 'ჯურნალისტ', meaningGeo: 'ჟურნალისტი', example: 'The journalist reported the truth.' },
          { word: 'Headline', pronunciation: 'ჰედლაინ', meaningGeo: 'სათაური (გაზეთის)', example: 'I read the shocking headline this morning.' },
          { word: 'Source', pronunciation: 'სორს', meaningGeo: 'წყარო', example: 'Is this news source reliable?' },
          { word: 'Broadcast', pronunciation: 'ბროდქასთ', meaningGeo: 'ტრანსლაცია / გადაცემა', example: 'The speech was broadcast worldwide.' }
        ],
        tasks: [
          {
            question: 'Report this sentence: Emma said: "I am happy."',
            type: 'translate',
            correctAnswer: 'Emma said that she was happy'
          }
        ]
      },
      {
        id: 2,
        title: 'Crime & Prevention',
        titleGeo: 'კრიმინალი და პრევენცია',
        description: 'Discuss laws, regulations, and safety rules in modern cities.',
        descriptionGeo: 'კანონებზე, რეგულაციებსა და ქალაქის უსაფრთხოებაზე მსჯელობა.',
        grammarFocus: 'Modal verbs of obligation (must, have to, should), Mixed conditionals introduction',
        grammarFocusGeo: 'ვალდებულების მოდალური ზმნები, შერეული პირობითი წინადადებების შესავალი',
        vocabulary: [
          { word: 'Law', pronunciation: 'ლოუ', meaningGeo: 'კანონი', example: 'Everyone must obey the law.' },
          { word: 'Prevent', pronunciation: 'ფრივენთ', meaningGeo: 'თავიდან აცილება / აღკვეთა', example: 'New security cameras prevent crime.' },
          { word: 'Court', pronunciation: 'ქორთ', meaningGeo: 'სასამართლო', example: 'The case was brought to court.' },
          { word: 'Innocent', pronunciation: 'ინოსენთ', meaningGeo: 'უდანაშაულო', example: 'He proved that he was completely innocent.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "You ___ drive on the left side of the street in Georgia; it is illegal."',
            type: 'fill-blank',
            options: ['must not', 'should not', 'don\'t have to'],
            correctAnswer: 'must not'
          }
        ]
      }
    ]
  },
  {
    level: 'C1-1',
    name: 'Upper-Intermediate 2',
    nameGeo: 'საშუალოზე მაღალი - ნაწილი 2',
    bookTitle: 'Oxford Navigate Advanced',
    description: 'Dive into complex academic topics, rich idioms, art, and world culture.',
    units: [
      {
        id: 1,
        title: 'Idiomatic Expressions',
        titleGeo: 'იდიომატური გამოთქმები',
        description: 'Incorporate native level idioms and phrasal verbs into daily speech.',
        descriptionGeo: 'ყოველდღიურ საუბარში ნეითივების დონის იდიომებისა და ფრაზული ზმნების გამოყენება.',
        grammarFocus: 'Inversion for emphasis, Cleft sentences (It is ... that ...)',
        grammarFocusGeo: 'ინვერსია ხაზგასასმელად, გაყოფილი წინადადებები',
        vocabulary: [
          { word: 'Bite the bullet', pronunciation: 'ბაით ზი ბულით', meaningGeo: 'თავის ხელში აყვანა / რთულ საქმეზე შეჭიდება', example: 'I had to bite the bullet and give the speech.' },
          { word: 'Under the weather', pronunciation: 'ანდერ ზი ვეზერ', meaningGeo: 'შეუძლოდ ყოფნა', example: 'I felt under the weather, so I stayed in bed.' },
          { word: 'Break a leg', pronunciation: 'ბრეიქ ე ლეგ', meaningGeo: 'წარმატების ვარსკვლავი გფარავდეს! (წარმატების სურვილისას)', example: 'Break a leg at your job interview today!' },
          { word: 'Spill the beans', pronunciation: 'სფილ ზი ბინზ', meaningGeo: 'საიდუმლოს გაცემა / წამოყრანტალება', example: 'Don\'t spill the beans about the surprise party.' }
        ],
        tasks: [
          {
            question: 'Which idiom means "to feel slightly sick"?',
            type: 'fill-blank',
            options: ['Bite the bullet', 'Under the weather', 'Break a leg'],
            correctAnswer: 'Under the weather'
          }
        ]
      },
      {
        id: 2,
        title: 'Art & Cultural Heritage',
        titleGeo: 'ხელოვნება და კულტურული მემკვიდრეობა',
        description: 'Discuss classical art forms, historic architectural marvels, and modern galleries.',
        descriptionGeo: 'კლასიკურ ხელოვნებასა და არქიტექტურაზე მსჯელობა.',
        grammarFocus: 'Participle clauses (-ing and -ed clauses), Subjunctive mood',
        grammarFocusGeo: 'მიმღეობიანი წინადადებები, კავშირებითი კილო (Subjunctive)',
        vocabulary: [
          { word: 'Heritage', pronunciation: 'ჰერითიჯ', meaningGeo: 'მემკვიდრეობა', example: 'Svetitskhoveli is a symbol of Georgian heritage.' },
          { word: 'Masterpiece', pronunciation: 'მასთერფის', meaningGeo: 'შედევრი', example: 'The Mona Lisa is a Renaissance masterpiece.' },
          { word: 'Exhibition', pronunciation: 'ექსიბიშენ', meaningGeo: 'გამოფენა', example: 'I visited an modern art exhibition.' },
          { word: 'Aesthetic', pronunciation: 'ესთეტიკ', meaningGeo: 'ესთეტიკური', example: 'The architecture has a beautiful aesthetic.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank using the subjunctive: "It is vital that he ___ present at the art museum today."',
            type: 'fill-blank',
            options: ['is', 'be', 'was'],
            correctAnswer: 'be'
          }
        ]
      }
    ]
  },
  {
    level: 'C1-2',
    name: 'Advanced 1',
    nameGeo: 'advanced - ნაწილი 1',
    bookTitle: 'Oxford Navigate Advanced II',
    description: 'Learn deep cognitive psychology, science, future predictions and human behavioral patterns.',
    units: [
      {
        id: 1,
        title: 'Psychology & Perception',
        titleGeo: 'ფსიქოლოგია და აღქმა',
        description: 'Analyze cognitive biases, emotional intelligence and human behavior.',
        descriptionGeo: 'ადამიანის ქცევისა და ემოციური ინტელექტის ანალიზი.',
        grammarFocus: 'Speculating about the past (must have / could have / should have done)',
        grammarFocusGeo: 'წარსულის შესახებ ვარაუდი (must have / could have / should have + III ფორმა)',
        vocabulary: [
          { word: 'Cognitive', pronunciation: 'ქოგნითივ', meaningGeo: 'კოგნიტური / შემეცნებითი', example: 'Reading improves cognitive abilities.' },
          { word: 'Perception', pronunciation: 'ფერსეფშენ', meaningGeo: 'აღქმა', example: 'Everyone\'s perception of art is different.' },
          { word: 'Bias', pronunciation: 'ბაიას', meaningGeo: 'მიკერძოებულობა', example: 'We must make decisions without bias.' },
          { word: 'Subconscious', pronunciation: 'საბქონშეს', meaningGeo: 'ქვეცნობიერი', example: 'Dreams often reflect our subconscious thoughts.' }
        ],
        tasks: [
          {
            question: 'Translate: "მას ალბათ დაავიწყდა გასაღები (She must have forgotten...)"',
            type: 'translate',
            correctAnswer: 'She must have forgotten the key'
          }
        ]
      },
      {
        id: 2,
        title: 'Science & Breakthroughs',
        titleGeo: 'მეცნიერება და აღმოჩენები',
        description: 'Discuss artificial intelligence, gene editing, and space explorations.',
        descriptionGeo: 'ხელოვნური ინტელექტის, გენეტიკისა და კოსმოსის კვლევის საკითხები.',
        grammarFocus: 'Advanced future structures, Future perfect and future perfect continuous',
        grammarFocusGeo: 'მომავალი დასრულებული და მომავალი დასრულებული განგრძობითი დროები',
        vocabulary: [
          { word: 'Breakthrough', pronunciation: 'ბრეიქთრუ', meaningGeo: 'რევოლუციური აღმოჩენა', example: 'This vaccine is a major medical breakthrough.' },
          { word: 'Evolution', pronunciation: 'ევოლუშენ', meaningGeo: 'ევოლუცია', example: 'The evolution of computers is incredibly fast.' },
          { word: 'Explore', pronunciation: 'იქსფლორ', meaningGeo: 'კვლევა / შესწავლა', example: 'Humanity will explore Mars in the near future.' },
          { word: 'Innovate', pronunciation: 'ინოვეით', meaningGeo: 'ინოვაციის შექმნა', example: 'Companies must innovate to survive.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "By 2030, scientists ___ discovered a cure for the illness."',
            type: 'fill-blank',
            options: ['will have', 'will', 'have'],
            correctAnswer: 'will have'
          }
        ]
      }
    ]
  },
  {
    level: 'C2-1',
    name: 'Advanced 2',
    nameGeo: 'advanced - ნაწილი 2',
    bookTitle: 'Cambridge English Proficiency CPE',
    description: 'Explore philosophy, native prose, deep conceptual frameworks and literary analysis.',
    units: [
      {
        id: 1,
        title: 'Philosophy & Ethics',
        titleGeo: 'ფილოსოფია და ეთიკა',
        description: 'Engage in debates about moral dilemmas and philosophical schools of thought.',
        descriptionGeo: 'მორალურ დილემებსა და ფილოსოფიურ მიმდინარეობებზე მსჯელობა.',
        grammarFocus: 'Conditional sub clauses (Provided that, As long as, Supposing that, But for)',
        grammarFocusGeo: 'პირობითი წინადადებების რთული კავშირები (Provided that, Supposing...)',
        vocabulary: [
          { word: 'Dilemma', pronunciation: 'დილემა', meaningGeo: 'დილემა', example: 'It is a complex moral dilemma with no easy answer.' },
          { word: 'Altruism', pronunciation: 'ალთრუიზმ', meaningGeo: 'ალტრუიზმი / უანგარობა', example: 'Pure altruism is rare but inspiring.' },
          { word: 'Paradox', pronunciation: 'ფარადოქს', meaningGeo: 'პარადოქსი', example: 'It is a paradox that the richer we get, the less time we feel we have.' },
          { word: 'Ethics', pronunciation: 'ეთიკს', meaningGeo: 'ეთიკა / ზნეობა', example: 'Medical ethics prevent doctors from sharing private records.' }
        ],
        tasks: [
          {
            question: 'Fill in the blank: "___ for your help, I would have failed completely."',
            type: 'fill-blank',
            options: ['But for', 'Supposing', 'As long as'],
            correctAnswer: 'But for'
          }
        ]
      },
      {
        id: 2,
        title: 'Literary Mastery',
        titleGeo: 'ლიტერატურული ოსტატობა',
        description: 'Read and dissect classic poetry, metaphors, and complex prose.',
        descriptionGeo: 'კლასიკური პოეზიის, მეტაფორებისა და რთული პროზის ანალიზი.',
        grammarFocus: 'Stylistic fronting, Rhetorical devices, Nominal relative clauses',
        grammarFocusGeo: 'სტილისტური ფრონტინგი, რიტორიკული ხერხები',
        vocabulary: [
          { word: 'Metaphor', pronunciation: 'მეთაფორ', meaningGeo: 'მეტაფორა', example: 'The writer uses water as a metaphor for freedom.' },
          { word: 'Eloquence', pronunciation: 'ელოქუენს', meaningGeo: 'მჭევრმეტყველება / ორატორული ნიჭი', example: 'The teacher explained the topic with great eloquence.' },
          { word: 'Ambiguity', pronunciation: 'ამბიგიუითი', meaningGeo: 'ორაზროვნება / ბუნდოვანება', example: 'There is some ambiguity in this poem\'s ending.' },
          { word: 'Prose', pronunciation: 'ფროუზ', meaningGeo: 'პროზა', example: 'She wrote beautiful, poetic prose.' }
        ],
        tasks: [
          {
            question: 'Rearrange to make a stylistically fronted sentence: "walked / Into / the / room / Sofia"',
            type: 'sentence-reorder',
            options: ['walked', 'Into', 'the', 'room', 'Sofia'],
            correctAnswer: 'Into the room walked Sofia'
          }
        ]
      }
    ]
  },
  {
    level: 'C2-2',
    name: 'Proficiency - Mastery',
    nameGeo: 'პროფესიული ფლობა',
    bookTitle: 'Cambridge English Proficiency CPE II',
    description: 'Ultimate mastery of English, native nuances, accent reduction, and global high-stakes debating.',
    units: [
      {
        id: 1,
        title: 'Accent Reduction & Nuances',
        titleGeo: 'აქცენტის შემცირება და ნიუანსები',
        description: 'Speak like a native, mastering subtle vocal intonations and colloquial flow.',
        descriptionGeo: 'ისაუბრეთ როგორც ნეითივმა, დახვეწეთ ინტონაციები და ბუნებრივი რიტმი.',
        grammarFocus: 'Emphatic structures, Advanced discourse markers, Subjunctive review',
        grammarFocusGeo: 'ხაზგასმული სტრუქტურები, მსჯელობის დამაკავშირებელი სიტყვები',
        vocabulary: [
          { word: 'Nuance', pronunciation: 'ნიუანს', meaningGeo: 'ნიუანსი / დეტალი', example: 'You must pay attention to every linguistic nuance.' },
          { word: 'Colloquial', pronunciation: 'ქოლოქვიალ', meaningGeo: 'სასაუბრო / არაფორმალური', example: 'Learning colloquial idioms helps you sound natural.' },
          { word: 'Intonation', pronunciation: 'ინთონეიშენ', meaningGeo: 'ინტონაცია', example: 'English intonation is more melodic than Georgian.' },
          { word: 'Flawless', pronunciation: 'ფლოულეს', meaningGeo: 'უმწიკვლო / სრულყოფილი', example: 'She speaks English with flawless grammar.' }
        ],
        tasks: [
          {
            question: 'Repeat this sentence: "I spent my afternoon studying advanced nuances of the English language."',
            type: 'repeat-word',
            correctAnswer: 'I spent my afternoon studying advanced nuances of the English language'
          }
        ]
      },
      {
        id: 2,
        title: 'Global Debate',
        titleGeo: 'გლობალური დებატები',
        description: 'Formulate arguments about high-stakes international topics, macroeconomics, and sociology.',
        descriptionGeo: 'არგუმენტების ჩამოყალიბება გლობალური ეკონომიკის, სოციოლოგიისა და პოლიტიკის თემებზე.',
        grammarFocus: 'Hedging and boosting arguments, Persuasive grammar styles',
        grammarFocusGeo: 'არგუმენტების გაძლიერებისა და შერბილების სტილები, დამყოლი გრამატიკა',
        vocabulary: [
          { word: 'Pragmatic', pronunciation: 'ფრაგმატიკ', meaningGeo: 'პრაგმატული / პრაქტიკული', example: 'We must take a pragmatic approach to solve this crisis.' },
          { word: 'Unprecedented', pronunciation: 'ანპრესედენთიდ', meaningGeo: 'უპრეცედენტო', example: 'The growth of artificial intelligence is unprecedented.' },
          { word: 'Advocate', pronunciation: 'ედვოქეით', meaningGeo: 'მხარდაჭერა / ადვოკატირება', example: 'She is a strong advocate for environmental protection.' },
          { word: 'Plausible', pronunciation: 'ფლოზიბლ', meaningGeo: 'სარწმუნო / სავარაუდო', example: 'That explanation is plausible but needs more scientific evidence.' }
        ],
        tasks: [
          {
            question: 'Which word means "never done or known before"?',
            type: 'fill-blank',
            options: ['Pragmatic', 'Unprecedented', 'Plausible'],
            correctAnswer: 'Unprecedented'
          }
        ]
      }
    ]
  }
];

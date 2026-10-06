export const technicalQuestionsPool = [
  // ==========================================
  // SECTION 1: DATA STRUCTURES & ALGORITHMS (DSA)
  // ==========================================
  {
    questionId: 'Q-001',
    prompt: 'Which data structure operates on a Last In, First Out (LIFO) principle?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'Queue' },
      { id: 'B', text: 'Tree' },
      { id: 'C', text: 'Stack' },
      { id: 'D', text: 'Graph' }
    ],
    correctOptionId: 'C',
    explanation: 'A stack pushes and pops elements from the top, adhering to the LIFO (Last In First Out) principle.'
  },
  {
    questionId: 'Q-002',
    prompt: 'What is the worst-case time complexity of binary search on a sorted array of N elements?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'O(1)' },
      { id: 'B', text: 'O(log N)' },
      { id: 'C', text: 'O(N)' },
      { id: 'D', text: 'O(N^2)' }
    ],
    correctOptionId: 'B',
    explanation: 'Binary search halves the search range in each iteration, resulting in O(log N) logarithmic time complexity.'
  },
  {
    questionId: 'Q-003',
    prompt: 'In a standard singly linked list, each node contains pointers to both the next node and the previous node.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. A singly linked list only maintains a pointer to the next node. A doubly linked list maintains pointers to both next and previous.'
  },
  {
    questionId: 'Q-004',
    prompt: 'In the worst-case scenario, standard QuickSort degrades to O(N^2) time complexity if an unbalanced pivot is chosen.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. When the selected pivot repeatedly yields partitions of size 1 and N-1 (e.g. sorted input with first/last element pivot), QuickSort degrades to O(N^2).'
  },
  {
    questionId: 'Q-005',
    prompt: 'You are implementing an Undo and Redo feature in a text editor. What combination of data structures is most suitable?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'Two Queues (Undo Queue and Redo Queue)' },
      { id: 'B', text: 'Two Stacks (Undo Stack and Redo Stack)' },
      { id: 'C', text: 'A Min-Heap and a Max-Heap' },
      { id: 'D', text: 'A Circular Singly Linked List' }
    ],
    correctOptionId: 'B',
    explanation: 'Two stacks provide O(1) push and pop for the most recent actions, seamlessly reversing and replaying changes.'
  },
  {
    questionId: 'Q-006',
    prompt: 'Which data structure follows the First-In, First-Out (FIFO) principle?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'Stack' },
      { id: 'B', text: 'Queue' },
      { id: 'C', text: 'Priority Queue' },
      { id: 'D', text: 'Binary Tree' }
    ],
    correctOptionId: 'B',
    explanation: 'A Queue enforces FIFO (First-In, First-Out), where elements are enqueued at the back and dequeued from the front.'
  },
  {
    questionId: 'Q-007',
    prompt: 'What is the average time complexity for key lookup and insertion in a Hash Table with a good hash function?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'O(1)' },
      { id: 'B', text: 'O(log N)' },
      { id: 'C', text: 'O(N)' },
      { id: 'D', text: 'O(N log N)' }
    ],
    correctOptionId: 'A',
    explanation: 'With a uniform hash function and low load factor, hash table average lookup and insertion time is O(1) constant time.'
  },
  {
    questionId: 'Q-008',
    prompt: 'A binary tree with N nodes will always have a height of floor(log2(N)).',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. A degenerate (skewed) binary tree can have a height of N, behaving identically to a linked list.'
  },
  {
    questionId: 'Q-009',
    prompt: 'A music player needs a "Play Next" queue where songs play in the exact sequence users request them. Which data structure should you select?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'DSA',
    options: [
      { id: 'A', text: 'Stack' },
      { id: 'B', text: 'Queue' },
      { id: 'C', text: 'Binary Search Tree' },
      { id: 'D', text: 'Trie' }
    ],
    correctOptionId: 'B',
    explanation: 'A queue maintains chronological arrival ordering, ensuring songs are played in the order they were scheduled.'
  },

  // ==========================================
  // SECTION 2: C / C++
  // ==========================================
  {
    questionId: 'Q-010',
    prompt: 'In C and C++, which operator is used to obtain the memory address of a variable?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'C/C++',
    options: [
      { id: 'A', text: '*' },
      { id: 'B', text: '&' },
      { id: 'C', text: '->' },
      { id: 'D', text: '%' }
    ],
    correctOptionId: 'B',
    explanation: 'The address-of operator (&) returns the pointer/memory address of an operand in C and C++.'
  },
  {
    questionId: 'Q-011',
    prompt: 'What occurs when memory allocated with malloc() in C is never deallocated before process completion?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'Segmentation fault immediately' },
      { id: 'B', text: 'A memory leak during program execution' },
      { id: 'C', text: 'A compile-time warning error' },
      { id: 'D', text: 'Automatic garbage collection sweeps it' }
    ],
    correctOptionId: 'B',
    explanation: 'C lacks automatic garbage collection. Neglecting to free dynamically allocated heap memory causes memory leaks.'
  },
  {
    questionId: 'Q-012',
    prompt: 'In C++, constructors cannot specify any return type, not even void.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Constructors in C++ do not have return types, as their sole role is initializing the instance.'
  },
  {
    questionId: 'Q-013',
    prompt: 'Standard C compilers enforce runtime array bounds checking, preventing out-of-bounds index reads automatically.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. C does not perform runtime array bounds checking, leading to undefined behavior or buffer overflow vulnerabilities.'
  },
  {
    questionId: 'Q-014',
    prompt: 'A program crashes after attempting to dereference a pointer whose allocated memory was already released with free(). What is this pointer termed?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'Void pointer' },
      { id: 'B', text: 'Dangling pointer' },
      { id: 'C', text: 'Wild pointer' },
      { id: 'D', text: 'Null pointer' }
    ],
    correctOptionId: 'B',
    explanation: 'A dangling pointer still points to a memory location that has been deallocated or freed.'
  },
  {
    questionId: 'Q-015',
    prompt: 'Which standard C library function allocates memory for an array of elements and initializes all bytes to zero?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'malloc()' },
      { id: 'B', text: 'calloc()' },
      { id: 'C', text: 'realloc()' },
      { id: 'D', text: 'memset()' }
    ],
    correctOptionId: 'B',
    explanation: 'calloc(num_elements, size) allocates contiguous heap memory and zeros out every byte.'
  },
  {
    questionId: 'Q-016',
    prompt: 'Which C++ keyword enables dynamic polymorphism and dynamic dispatch for member functions in derived classes?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'static' },
      { id: 'B', text: 'virtual' },
      { id: 'C', text: 'inline' },
      { id: 'D', text: 'friend' }
    ],
    correctOptionId: 'B',
    explanation: 'Declaring a member function virtual instructs the compiler to use dynamic dispatch via the virtual method table (vtable).'
  },
  {
    questionId: 'Q-017',
    prompt: 'In C++, deleting an object of a derived class via a pointer to its base class leads to undefined behavior because derived destructors are not invoked. How do you fix this?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'C/C++',
    options: [
      { id: 'A', text: 'Declare the base class destructor as virtual' },
      { id: 'B', text: 'Use free() instead of delete' },
      { id: 'C', text: 'Make all base class methods private' },
      { id: 'D', text: 'Declare the derived class as static' }
    ],
    correctOptionId: 'A',
    explanation: 'A virtual base destructor ensures the derived class destructor executes first before cleaning up base class resources.'
  },

  // ==========================================
  // SECTION 3: JAVASCRIPT
  // ==========================================
  {
    questionId: 'Q-018',
    prompt: 'Which keyword declares a block-scoped identifier that cannot be reassigned in JavaScript?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'var' },
      { id: 'B', text: 'let' },
      { id: 'C', text: 'const' },
      { id: 'D', text: 'fixed' }
    ],
    correctOptionId: 'C',
    explanation: 'const creates a block-scoped immutable binding that cannot be reassigned.'
  },
  {
    questionId: 'Q-019',
    prompt: 'What does the expression `typeof null` evaluate to in JavaScript?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: '"null"' },
      { id: 'B', text: '"object"' },
      { id: 'C', text: '"undefined"' },
      { id: 'D', text: '"boolean"' }
    ],
    correctOptionId: 'B',
    explanation: 'In JavaScript, typeof null evaluates to "object" due to a historic legacy design in early JS implementations.'
  },
  {
    questionId: 'Q-020',
    prompt: 'The strict equality operator (===) compares values without performing automatic type conversion (coercion).',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. The === operator requires both value and type to be identical without coercing types.'
  },
  {
    questionId: 'Q-021',
    prompt: 'Arrow functions in JavaScript have their own `this` binding that is dynamically determined when invoked.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. Arrow functions do not bind their own `this`; they inherit `this` lexically from the surrounding scope.'
  },
  {
    questionId: 'Q-022',
    prompt: 'An auto-complete input field triggers an API request on every keystroke. To prevent network congestion, you want to wait 300ms after the user stops typing before making the request. Which technique should you use?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'Throttling' },
      { id: 'B', text: 'Debouncing' },
      { id: 'C', text: 'Memoization' },
      { id: 'D', text: 'Currying' }
    ],
    correctOptionId: 'B',
    explanation: 'Debouncing delays function execution until a specified quiet period has elapsed with no new invocations.'
  },
  {
    questionId: 'Q-023',
    prompt: 'Which native method serializes a JavaScript object into a valid JSON string?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'JSON.parse()' },
      { id: 'B', text: 'JSON.stringify()' },
      { id: 'C', text: 'JSON.encode()' },
      { id: 'D', text: 'Object.toJSON()' }
    ],
    correctOptionId: 'B',
    explanation: 'JSON.stringify() converts a JavaScript object or primitive value into a JSON formatted string.'
  },
  {
    questionId: 'Q-024',
    prompt: 'Which asynchronous callback executes in the JavaScript Microtask Queue rather than the Macrotask Queue?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'setTimeout callback' },
      { id: 'B', text: 'setInterval callback' },
      { id: 'C', text: 'Promise.then() callback' },
      { id: 'D', text: 'setImmediate callback' }
    ],
    correctOptionId: 'C',
    explanation: 'Promise resolution handlers (.then, .catch, .finally) run in the microtask queue, which drains before macrotasks.'
  },
  {
    questionId: 'Q-025',
    prompt: 'In JavaScript, evaluating `NaN === NaN` yields true.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. IEEE 754 defines NaN as unequal to all values, including itself. Use Number.isNaN() to test for NaN.'
  },
  {
    questionId: 'Q-026',
    prompt: 'Instead of attaching click event listeners to 500 individual table row buttons, you attach a single listener to the parent table. What JavaScript pattern is this?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'Event Delegation' },
      { id: 'B', text: 'Event Polling' },
      { id: 'C', text: 'Observer Throttling' },
      { id: 'D', text: 'Prototype Chaining' }
    ],
    correctOptionId: 'A',
    explanation: 'Event Delegation leverages DOM event bubbling to manage multiple child elements using a single parent handler.'
  },
  {
    questionId: 'Q-027',
    prompt: 'What does `Array.prototype.map()` return in JavaScript?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'JavaScript',
    options: [
      { id: 'A', text: 'The original array mutated in-place' },
      { id: 'B', text: 'A new array with the return value of each callback' },
      { id: 'C', text: 'A single aggregated value' },
      { id: 'D', text: 'The count of matched items' }
    ],
    correctOptionId: 'B',
    explanation: 'The map() method creates a new array populated with the results of calling a provided function on every element in the calling array.'
  },

  // ==========================================
  // SECTION 4: MERN STACK
  // ==========================================
  {
    questionId: 'Q-028',
    prompt: 'What does the acronym MERN stand for in full-stack web development?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'MySQL, Express, Ruby, Next' },
      { id: 'B', text: 'MongoDB, Express, React, Node.js' },
      { id: 'C', text: 'MariaDB, Ember, React, Nest' },
      { id: 'D', text: 'Memcached, Express, Redux, Node.js' }
    ],
    correctOptionId: 'B',
    explanation: 'MERN is an acronym for MongoDB, Express.js, React.js, and Node.js.'
  },
  {
    questionId: 'Q-029',
    prompt: 'Which React hook is designed to manage side effects such as data fetching and DOM subscriptions?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'useState' },
      { id: 'B', text: 'useEffect' },
      { id: 'C', text: 'useContext' },
      { id: 'D', text: 'useRef' }
    ],
    correctOptionId: 'B',
    explanation: 'useEffect lets functional React components synchronize with external systems and run lifecycle side effects.'
  },
  {
    questionId: 'Q-030',
    prompt: 'React functional components automatically re-render whenever their state variables or received props change.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. React triggers a re-render phase when state updater functions are called or when props received by the component change.'
  },
  {
    questionId: 'Q-031',
    prompt: 'In Express.js middleware, if neither `next()` is called nor a response (`res.send`) is returned, the client request remains hanging.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Express middleware must either pass control along with next() or end the request-response cycle.'
  },
  {
    questionId: 'Q-032',
    prompt: 'A React dashboard page is sluggish because it attempts to render 15,000 DOM rows at once. What is the recommended performance solution?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'Convert all elements into static SVGs' },
      { id: 'B', text: 'Implement virtualized scrolling (windowing) with react-window' },
      { id: 'C', text: 'Store the rows directly inside localStorage' },
      { id: 'D', text: 'Increase the client machine RAM' }
    ],
    correctOptionId: 'B',
    explanation: 'Virtualization renders only items currently visible inside the viewport, drastically reducing DOM node overhead.'
  },
  {
    questionId: 'Q-033',
    prompt: 'Which built-in Express middleware is used to parse incoming JSON request payloads into `req.body`?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'express.static()' },
      { id: 'B', text: 'express.json()' },
      { id: 'C', text: 'express.urlencoded()' },
      { id: 'D', text: 'express.raw()' }
    ],
    correctOptionId: 'B',
    explanation: 'express.json() parses incoming HTTP request bodies formatted in JSON and attaches the parsed object to req.body.'
  },
  {
    questionId: 'Q-034',
    prompt: 'What is the primary role of the `useMemo` hook in React functional components?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'To persist data across browser tabs' },
      { id: 'B', text: 'To memoize expensive computations between re-renders' },
      { id: 'C', text: 'To bind HTML inputs to React state' },
      { id: 'D', text: 'To trigger side-effects after mounting' }
    ],
    correctOptionId: 'B',
    explanation: 'useMemo caches the calculated result of a function and only recalculates it when specified dependencies change.'
  },
  {
    questionId: 'Q-035',
    prompt: 'Mutating React state directly (e.g. `state.count = 5`) is safe and guaranteed to trigger component re-renders.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. React requires state updates to be treated as immutable via setter functions (e.g. setCount) to properly schedule re-renders.'
  },
  {
    questionId: 'Q-036',
    prompt: 'When your React client on localhost:5173 calls your Express backend on localhost:5000, requests fail with a CORS error. How do you solve this on the backend?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'Install and configure the `cors` middleware in Express' },
      { id: 'B', text: 'Disable SSL certificates on the client browser' },
      { id: 'C', text: 'Convert all POST endpoints to GET endpoints' },
      { id: 'D', text: 'Run MongoDB on port 5173' }
    ],
    correctOptionId: 'A',
    explanation: 'Using the `cors` package sets the proper Access-Control-Allow-Origin response headers, allowing the browser cross-origin requests.'
  },
  {
    questionId: 'Q-037',
    prompt: 'In MongoDB, which entity corresponds conceptually to a table in a relational SQL database?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'MERN Stack',
    options: [
      { id: 'A', text: 'Document' },
      { id: 'B', text: 'Collection' },
      { id: 'C', text: 'Field' },
      { id: 'D', text: 'Shard' }
    ],
    correctOptionId: 'B',
    explanation: 'In MongoDB, collections contain BSON documents, functioning analogously to tables containing rows in relational databases.'
  },

  // ==========================================
  // SECTION 5: DBMS & SQL
  // ==========================================
  {
    questionId: 'Q-038',
    prompt: 'In relational database ACID transactions, what does the letter "C" stand for?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'DBMS',
    options: [
      { id: 'A', text: 'Concurrency' },
      { id: 'B', text: 'Consistency' },
      { id: 'C', text: 'Compatibility' },
      { id: 'D', text: 'Clustering' }
    ],
    correctOptionId: 'B',
    explanation: 'ACID stands for Atomicity, Consistency, Isolation, and Durability.'
  },
  {
    questionId: 'Q-039',
    prompt: 'Which SQL clause is used to filter aggregated results generated by a `GROUP BY` clause?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'SQL',
    options: [
      { id: 'A', text: 'WHERE' },
      { id: 'B', text: 'HAVING' },
      { id: 'C', text: 'ORDER BY' },
      { id: 'D', text: 'LIMIT' }
    ],
    correctOptionId: 'B',
    explanation: 'WHERE filters individual rows before aggregation; HAVING filters groups after aggregation.'
  },
  {
    questionId: 'Q-040',
    prompt: 'A column designated as a Primary Key in SQL allows storing NULL values as long as other values are unique.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'SQL',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. Primary Key columns enforce both uniqueness and the NOT NULL constraint strictly.'
  },
  {
    questionId: 'Q-041',
    prompt: 'Adding an excessive number of indexes on a table speeds up read queries but degrades INSERT, UPDATE, and DELETE write performance.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'DBMS',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Every write operation must update the base table as well as all associated B-tree indexes.'
  },
  {
    questionId: 'Q-042',
    prompt: 'A query joining `Orders` and `Customers` tables on `customer_id` takes 8 seconds due to full table scans. What is the fastest optimization step?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'SQL',
    options: [
      { id: 'A', text: 'Create an index on `customer_id` in both tables' },
      { id: 'B', text: 'Change the database port number' },
      { id: 'C', text: 'Convert all integer IDs to VARCHAR' },
      { id: 'D', text: 'Replace INNER JOIN with CROSS JOIN' }
    ],
    correctOptionId: 'A',
    explanation: 'Indexing join keys allows the database query engine to execute efficient index lookups instead of full table scans.'
  },
  {
    questionId: 'Q-043',
    prompt: 'Which SQL constraint ensures that every value in a specified column is distinct across all rows?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'SQL',
    options: [
      { id: 'A', text: 'CHECK' },
      { id: 'B', text: 'UNIQUE' },
      { id: 'C', text: 'DEFAULT' },
      { id: 'D', text: 'FOREIGN KEY' }
    ],
    correctOptionId: 'B',
    explanation: 'The UNIQUE constraint guarantees that all values in a column are distinct.'
  },
  {
    questionId: 'Q-044',
    prompt: 'Which database normalization form specifically requires eliminating partial functional dependencies on composite primary keys?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'DBMS',
    options: [
      { id: 'A', text: 'First Normal Form (1NF)' },
      { id: 'B', text: 'Second Normal Form (2NF)' },
      { id: 'C', text: 'Third Normal Form (3NF)' },
      { id: 'D', text: 'Boyce-Codd Normal Form (BCNF)' }
    ],
    correctOptionId: 'B',
    explanation: '2NF requires 1NF compliance and mandates that all non-key attributes are fully functionally dependent on the entire primary key.'
  },
  {
    questionId: 'Q-045',
    prompt: 'A Foreign Key in a relational table must always point to a column that is defined as a Primary Key or UNIQUE in the referenced table.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'DBMS',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. To guarantee referential integrity, foreign key references must resolve unambiguously to a candidate key.'
  },
  {
    questionId: 'Q-046',
    prompt: 'Two users click "Book Ticket" for the single remaining seat at the exact same instant, resulting in double-booking. What database strategy prevents this issue?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'DBMS',
    options: [
      { id: 'A', text: 'Atomic transactions with pessimistic/optimistic concurrency locking' },
      { id: 'B', text: 'Executing client-side JavaScript button disabling only' },
      { id: 'C', text: 'Saving ticket states into browser cookies' },
      { id: 'D', text: 'Increasing the database server RAM size' }
    ],
    correctOptionId: 'A',
    explanation: 'Database transactions with row locking (e.g. SELECT FOR UPDATE or version checks) ensure atomic updates, preventing race conditions.'
  },
  {
    questionId: 'Q-047',
    prompt: 'Which SQL command empties an entire table rapidly by deallocating data pages without logging individual row deletions?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'SQL',
    options: [
      { id: 'A', text: 'DELETE' },
      { id: 'B', text: 'TRUNCATE' },
      { id: 'C', text: 'DROP' },
      { id: 'D', text: 'CLEAR' }
    ],
    correctOptionId: 'B',
    explanation: 'TRUNCATE TABLE removes all rows rapidly by deallocating pages, with minimal transaction log overhead compared to DELETE.'
  },

  // ==========================================
  // SECTION 6: OPERATING SYSTEMS
  // ==========================================
  {
    questionId: 'Q-048',
    prompt: 'What core program of an operating system controls computer hardware and manages CPU, memory, and devices?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'Shell' },
      { id: 'B', text: 'Kernel' },
      { id: 'C', text: 'Bootloader' },
      { id: 'D', text: 'Compiler' }
    ],
    correctOptionId: 'B',
    explanation: 'The kernel is the foundational core of an OS that directly interfaces with hardware and manages processes.'
  },
  {
    questionId: 'Q-049',
    prompt: 'Which CPU scheduling algorithm assigns a fixed time quantum cyclically to each ready process?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'First-Come, First-Served (FCFS)' },
      { id: 'B', text: 'Round Robin (RR)' },
      { id: 'C', text: 'Shortest Job First (SJF)' },
      { id: 'D', text: 'Multilevel Queue' }
    ],
    correctOptionId: 'B',
    explanation: 'Round Robin allocates a fixed time quantum to each process in FIFO order, preempting when the quantum expires.'
  },
  {
    questionId: 'Q-050',
    prompt: 'Multiple threads created within the same process share the same virtual address space, heap memory, and open file descriptors.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Threads within a process share memory and resources, but each thread possesses its own private stack and registers.'
  },
  {
    questionId: 'Q-051',
    prompt: 'A deadlock can occur even if one of the four Coffman conditions (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait) is absent.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. All four Coffman conditions must hold simultaneously for a system deadlock to manifest.'
  },
  {
    questionId: 'Q-052',
    prompt: 'A server CPU utilization drops to 2% while disk I/O sits pegged at 100% because the OS is continuously swapping memory pages back and forth. What is this state called?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'Thrashing' },
      { id: 'B', text: 'Starvation' },
      { id: 'C', text: 'Deadlock' },
      { id: 'D', text: 'Segmentation Fault' }
    ],
    correctOptionId: 'A',
    explanation: 'Thrashing occurs when the system spends more time paging memory to disk than executing actual instructions.'
  },
  {
    questionId: 'Q-053',
    prompt: 'What is the term for the process of saving the execution state of a CPU process and restoring another to resume execution?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'Paging' },
      { id: 'B', text: 'Context Switching' },
      { id: 'C', text: 'Spooling' },
      { id: 'D', text: 'Interrupt Vectoring' }
    ],
    correctOptionId: 'B',
    explanation: 'A context switch stores and restores the state (PCB) of a process or thread so execution can be resumed later.'
  },
  {
    questionId: 'Q-054',
    prompt: 'Which synchronization primitive is an integer counter modified only via atomic wait (P) and signal (V) operations?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'Spinlock' },
      { id: 'B', text: 'Semaphore' },
      { id: 'C', text: 'Pipe' },
      { id: 'D', text: 'Socket' }
    ],
    correctOptionId: 'B',
    explanation: 'A semaphore is an integer variable accessed through atomic wait() and signal() operations to manage resource pools.'
  },
  {
    questionId: 'Q-055',
    prompt: 'Virtual memory allows an operating system to execute programs whose memory requirements exceed physical RAM capacity.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Virtual memory maps virtual addresses to physical pages and swaps dormant pages to secondary storage.'
  },
  {
    questionId: 'Q-056',
    prompt: 'A child process finishes execution, but its parent process fails to invoke `wait()` to collect its termination exit code. What process state does this child occupy?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Operating Systems',
    options: [
      { id: 'A', text: 'Orphan process' },
      { id: 'B', text: 'Zombie process' },
      { id: 'C', text: 'Daemon process' },
      { id: 'D', text: 'Suspended process' }
    ],
    correctOptionId: 'B',
    explanation: 'A zombie process has finished execution but still holds an entry in the process table until its parent reads its status.'
  },

  // ==========================================
  // SECTION 7: COMPUTER NETWORKS
  // ==========================================
  {
    questionId: 'Q-057',
    prompt: 'What standard TCP port number is utilized for secure web browsing over HTTPS?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: '80' },
      { id: 'B', text: '443' },
      { id: 'C', text: '8080' },
      { id: 'D', text: '22' }
    ],
    correctOptionId: 'B',
    explanation: 'Port 80 is HTTP, while port 443 is the standard default port for HTTPS.'
  },
  {
    questionId: 'Q-058',
    prompt: 'Which protocol translates human-readable domain names like `example.com` into numerical IP addresses?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'DHCP' },
      { id: 'B', text: 'DNS' },
      { id: 'C', text: 'ARP' },
      { id: 'D', text: 'NAT' }
    ],
    correctOptionId: 'B',
    explanation: 'The Domain Name System (DNS) resolves human-friendly hostnames into machine-routable IP addresses.'
  },
  {
    questionId: 'Q-059',
    prompt: 'TCP provides reliable, ordered, and error-checked delivery of packets, whereas UDP is connectionless without retransmissions.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. TCP guarantees sequenced, acknowledged delivery; UDP prioritizes low latency with zero delivery guarantees.'
  },
  {
    questionId: 'Q-060',
    prompt: 'In the 7-layer OSI model, the Internet Protocol (IP) operates at Layer 2 (Data Link Layer).',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. IP operates at Layer 3 (Network Layer). Layer 2 handles MAC addressing and framing.'
  },
  {
    questionId: 'Q-061',
    prompt: 'You can ping an API host IP successfully, but web requests fail. You need to verify if port 443 is open and listening. Which CLI tool should you use?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'netcat (nc) or curl -v' },
      { id: 'B', text: 'ipconfig' },
      { id: 'C', text: 'whois' },
      { id: 'D', text: 'arp -a' }
    ],
    correctOptionId: 'A',
    explanation: 'Netcat or curl tests TCP handshakes on specific remote ports to check connectivity and open listening sockets.'
  },
  {
    questionId: 'Q-062',
    prompt: 'What is the standard IPv4 loopback address representing localhost?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: '192.168.1.1' },
      { id: 'B', text: '127.0.0.1' },
      { id: 'C', text: '10.0.0.1' },
      { id: 'D', text: '255.255.255.255' }
    ],
    correctOptionId: 'B',
    explanation: '127.0.0.1 is the reserved IPv4 loopback address routing back to the local host machine.'
  },
  {
    questionId: 'Q-063',
    prompt: 'What sequence of packets establishes a standard TCP connection before data exchange?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'ACK -> SYN -> FIN' },
      { id: 'B', text: 'SYN -> SYN-ACK -> ACK' },
      { id: 'C', text: 'PING -> PONG -> ACK' },
      { id: 'D', text: 'HELLO -> ACCEPT -> DATA' }
    ],
    correctOptionId: 'B',
    explanation: 'The TCP 3-way handshake begins with SYN from client, SYN-ACK from server, and final ACK from client.'
  },
  {
    questionId: 'Q-064',
    prompt: 'A MAC address is a 48-bit unique physical hardware identifier assigned to network interface controllers (NICs).',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Standard Ethernet MAC addresses are 48-bit hex identifiers burned into hardware interfaces.'
  },
  {
    questionId: 'Q-065',
    prompt: 'A fast-paced multiplayer FPS game experiences unacceptable input lag because lost coordinate packets are being resent over TCP. Which protocol should be used for player position updates?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Computer Networks',
    options: [
      { id: 'A', text: 'TCP' },
      { id: 'B', text: 'UDP' },
      { id: 'C', text: 'FTP' },
      { id: 'D', text: 'SMTP' }
    ],
    correctOptionId: 'B',
    explanation: 'UDP delivers high-throughput real-time coordinates without head-of-line blocking or retransmission delays.'
  },

  // ==========================================
  // SECTION 8: GIT & GITHUB
  // ==========================================
  {
    questionId: 'Q-066',
    prompt: 'Which Git command creates a new branch and immediately checks it out into your working directory?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'git branch -d <name>' },
      { id: 'B', text: 'git checkout -b <name>' },
      { id: 'C', text: 'git commit -b <name>' },
      { id: 'D', text: 'git fetch -b <name>' }
    ],
    correctOptionId: 'B',
    explanation: 'git checkout -b <name> (or git switch -c <name>) creates a branch and immediately switches to it.'
  },
  {
    questionId: 'Q-067',
    prompt: 'Which command stages all modified and newly created files in the current directory for the next commit?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'git add .' },
      { id: 'B', text: 'git commit -a' },
      { id: 'C', text: 'git stage --push' },
      { id: 'D', text: 'git save -all' }
    ],
    correctOptionId: 'A',
    explanation: 'git add . stages all changes in the current directory and subdirectories into the staging area.'
  },
  {
    questionId: 'Q-068',
    prompt: 'The command `git pull` is effectively a shortcut that executes `git fetch` followed by `git merge`.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. git pull fetches remote commits and automatically merges the upstream branch into your local branch.'
  },
  {
    questionId: 'Q-069',
    prompt: 'Executing `git reset --hard HEAD` preserves your uncommitted modifications as unstaged files in the workspace.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. `git reset --hard` completely overwrites and discards both staged and unstaged working tree changes.'
  },
  {
    questionId: 'Q-070',
    prompt: 'You have uncommitted feature code, but must urgently switch to `main` to hotfix a bug without creating a premature commit. What command shelves your changes temporarily?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'git stash' },
      { id: 'B', text: 'git pop' },
      { id: 'C', text: 'git revert' },
      { id: 'D', text: 'git rollback' }
    ],
    correctOptionId: 'A',
    explanation: 'git stash saves uncommitted modifications to a dirty working directory onto a stack and resets to HEAD.'
  },
  {
    questionId: 'Q-071',
    prompt: 'What configuration file inside a Git repository specifies patterns of files that Git should intentionally ignore?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: '.gitconfig' },
      { id: 'B', text: '.gitignore' },
      { id: 'C', text: '.gitmodules' },
      { id: 'D', text: '.gitattributes' }
    ],
    correctOptionId: 'B',
    explanation: 'The .gitignore file specifies untracked files and folder patterns (such as node_modules/) that Git will omit.'
  },
  {
    questionId: 'Q-072',
    prompt: 'Using `git rebase` rewrites commit history by moving branch commits onto a new base commit, creating a linear history without merge commits.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Rebase reapplies commits on top of another base tip, maintaining a clean, linear commit history.'
  },
  {
    questionId: 'Q-073',
    prompt: 'Two teammates edited line 42 in `routes.js` differently. Attempting to merge produces a "CONFLICT" warning. What must the developer do?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Git/GitHub',
    options: [
      { id: 'A', text: 'Open the file, resolve conflict markers manually, stage with `git add`, and commit' },
      { id: 'B', text: 'Delete the entire .git folder and re-clone the repository' },
      { id: 'C', text: 'Run `git format-disk`' },
      { id: 'D', text: 'Wait 10 minutes for Git auto-sync' }
    ],
    correctOptionId: 'A',
    explanation: 'Merge conflicts require developers to inspect the conflict markers (`<<<<<<<`), resolve the differences, stage the file, and commit.'
  },

  // ==========================================
  // SECTION 9: APIS & WEB ARCHITECTURE
  // ==========================================
  {
    questionId: 'Q-074',
    prompt: 'Which HTTP method is conventionally used to create a new resource in a RESTful API?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'GET' },
      { id: 'B', text: 'POST' },
      { id: 'C', text: 'PUT' },
      { id: 'D', text: 'DELETE' }
    ],
    correctOptionId: 'B',
    explanation: 'POST is the standard REST method for submitting data to create a new subordinate resource.'
  },
  {
    questionId: 'Q-075',
    prompt: 'Which HTTP status code indicates that the requested server endpoint or resource could not be found?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'APIs',
    options: [
      { id: 'A', text: '200 OK' },
      { id: 'B', text: '400 Bad Request' },
      { id: 'C', text: '404 Not Found' },
      { id: 'D', text: '500 Internal Server Error' }
    ],
    correctOptionId: 'C',
    explanation: '404 Not Found indicates that the origin server did not find a current representation for the target resource.'
  },
  {
    questionId: 'Q-076',
    prompt: 'A standard RESTful GET request should be safe and idempotent, meaning it should not alter server-side resource state.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. GET requests are read-only; executing them multiple times produces identical outcomes without mutating server state.'
  },
  {
    questionId: 'Q-077',
    prompt: 'In REST API design, HTTP PUT typically replaces a resource entirely, whereas HTTP PATCH applies partial modifications.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. PUT sends a full replacement payload, whereas PATCH transmits only the fields to be modified.'
  },
  {
    questionId: 'Q-078',
    prompt: 'An authenticated user tries to delete an admin setting, but their user role lacks the required administrative permissions. Which HTTP status code should the API return?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'APIs',
    options: [
      { id: 'A', text: '401 Unauthorized' },
      { id: 'B', text: '403 Forbidden' },
      { id: 'C', text: '404 Not Found' },
      { id: 'D', text: '502 Bad Gateway' }
    ],
    correctOptionId: 'B',
    explanation: '401 indicates missing or invalid authentication credentials. 403 indicates authentication was recognized but authorization is forbidden.'
  },
  {
    questionId: 'Q-079',
    prompt: 'What format has become the universal lightweight standard for payload transmission in modern web APIs?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'XML' },
      { id: 'B', text: 'JSON' },
      { id: 'C', text: 'YAML' },
      { id: 'D', text: 'CSV' }
    ],
    correctOptionId: 'B',
    explanation: 'JSON (JavaScript Object Notation) is the predominant data interchange format for modern REST and GraphQL APIs.'
  },
  {
    questionId: 'Q-080',
    prompt: 'Which standard HTTP header is used to pass a JSON Web Token (JWT) as a Bearer credential to an API?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'Content-Type' },
      { id: 'B', text: 'Authorization' },
      { id: 'C', text: 'X-Forwarded-For' },
      { id: 'D', text: 'Accept-Encoding' }
    ],
    correctOptionId: 'B',
    explanation: 'The Authorization header holds the token using the format `Bearer <token>`.'
  },
  {
    questionId: 'Q-081',
    prompt: 'HTTP status codes in the 5xx family represent client-side validation failures.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'APIs',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. 4xx codes indicate client-side errors (e.g. 400 Bad Request); 5xx codes denote server-side crashes or errors.'
  },
  {
    questionId: 'Q-082',
    prompt: 'A bot sends 2,000 API requests per second to your authentication endpoint. Your rate-limiting gateway halts the requests. What HTTP status code should be returned?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'APIs',
    options: [
      { id: 'A', text: '429 Too Many Requests' },
      { id: 'B', text: '503 Service Unavailable' },
      { id: 'C', text: '408 Request Timeout' },
      { id: 'D', text: '405 Method Not Allowed' }
    ],
    correctOptionId: 'A',
    explanation: '429 Too Many Requests informs the client that they have exceeded their allotted rate limit in a given timeframe.'
  },

  // ==========================================
  // SECTION 10: CYBERSECURITY
  // ==========================================
  {
    questionId: 'Q-083',
    prompt: 'Which vulnerability occurs when unsanitized user input is concatenated directly into SQL query strings?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'Cross-Site Scripting (XSS)' },
      { id: 'B', text: 'SQL Injection (SQLi)' },
      { id: 'C', text: 'Cross-Site Request Forgery (CSRF)' },
      { id: 'D', text: 'Buffer Overflow' }
    ],
    correctOptionId: 'B',
    explanation: 'SQL Injection happens when user input manipulates raw database queries. Using parameterized queries mitigates it.'
  },
  {
    questionId: 'Q-084',
    prompt: 'What is the primary method to defend web applications against Stored and Reflected Cross-Site Scripting (XSS)?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'Output encoding, HTML sanitization, and Content Security Policy (CSP)' },
      { id: 'B', text: 'Disabling HTTPS encryption' },
      { id: 'C', text: 'Switching from JSON to XML' },
      { id: 'D', text: 'Using static IP addresses' }
    ],
    correctOptionId: 'A',
    explanation: 'Context-aware output encoding and strict Content Security Policies prevent malicious user scripts from running in browsers.'
  },
  {
    questionId: 'Q-085',
    prompt: 'Storing user passwords as plain text in a production database is secure as long as the database is located in a private subnet.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. Passwords must always be salted and hashed using cryptographically robust adaptive hashing algorithms (e.g. bcrypt, Argon2).'
  },
  {
    questionId: 'Q-086',
    prompt: 'Symmetric cryptography requires two distinct keys (a public key and a private key), while asymmetric cryptography uses only one shared secret key.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. Symmetric cryptography uses one single secret key. Asymmetric cryptography uses a public and private key pair.'
  },
  {
    questionId: 'Q-087',
    prompt: 'A third-party phishing site tricks an authenticated user\'s browser into executing an unauthorized state-changing transfer using their existing cookies. What attack is this, and what is the primary defense?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'CSRF; mitigated by Anti-CSRF tokens and SameSite cookie attributes' },
      { id: 'B', text: 'DDoS; mitigated by CDN caching' },
      { id: 'C', text: 'SQLi; mitigated by changing database ports' },
      { id: 'D', text: 'Man-in-the-Middle; mitigated by FTP' }
    ],
    correctOptionId: 'A',
    explanation: 'Cross-Site Request Forgery (CSRF) abuses stored browser cookies; anti-CSRF tokens and SameSite=Strict cookies protect against it.'
  },
  {
    questionId: 'Q-088',
    prompt: 'What cryptographic protocol layer does HTTPS use on top of TCP to provide data confidentiality and integrity?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Cybersecurity',
    options: [
      { id: 'A', text: 'TLS (Transport Layer Security)' },
      { id: 'B', text: 'SSH' },
      { id: 'C', text: 'IPsec' },
      { id: 'D', text: 'SNMP' }
    ],
    correctOptionId: 'A',
    explanation: 'HTTPS encrypts standard HTTP requests using TLS (Transport Layer Security, previously known as SSL).'
  },

  // ==========================================
  // SECTION 11: CLOUD & DEVOPS
  // ==========================================
  {
    questionId: 'Q-089',
    prompt: 'Which software platform is the industry standard for packaging applications and their dependencies into lightweight containers?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'Vagrant' },
      { id: 'B', text: 'Docker' },
      { id: 'C', text: 'Jenkins' },
      { id: 'D', text: 'Terraform' }
    ],
    correctOptionId: 'B',
    explanation: 'Docker provides containerization, packaging code, runtime, and libraries into reproducible portable container images.'
  },
  {
    questionId: 'Q-090',
    prompt: 'What is the primary function of Kubernetes (K8s) in modern cloud architecture?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'Container orchestration, automated scaling, and deployment management' },
      { id: 'B', text: 'Compiling JavaScript into binary executables' },
      { id: 'C', text: 'Managing Git branch merge conflicts' },
      { id: 'D', text: 'Frontend UI component rendering' }
    ],
    correctOptionId: 'A',
    explanation: 'Kubernetes automates deploying, scaling, load balancing, and managing containerized applications across host clusters.'
  },
  {
    questionId: 'Q-091',
    prompt: 'In CI/CD, "Continuous Integration" refers to the automated practice of regularly integrating, compiling, and testing code changes in a shared repository.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Continuous Integration automatically runs builds and automated test suites on code pushes to catch bugs early.'
  },
  {
    questionId: 'Q-092',
    prompt: 'Docker containers share the host operating system kernel, making them significantly more lightweight than full Virtual Machines (VMs).',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Containers share the host kernel and isolate processes via cgroups and namespaces, avoiding the overhead of guest OS kernels.'
  },
  {
    questionId: 'Q-093',
    prompt: 'A release engineering team spins up a new version of their app alongside the current production version, tests it live, and switches router traffic over with zero downtime. What deployment pattern is this?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'Blue-Green Deployment' },
      { id: 'B', text: 'Big Bang Deployment' },
      { id: 'C', text: 'Shadow Forking' },
      { id: 'D', text: 'Cold Swap' }
    ],
    correctOptionId: 'A',
    explanation: 'Blue-Green deployment runs two identical environments; traffic is flipped from active (blue) to new (green) seamlessly.'
  },
  {
    questionId: 'Q-094',
    prompt: 'Which Amazon Web Services (AWS) offering provides resizable, on-demand virtual compute servers in the cloud?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'Cloud/DevOps',
    options: [
      { id: 'A', text: 'Amazon S3' },
      { id: 'B', text: 'Amazon EC2' },
      { id: 'C', text: 'Amazon DynamoDB' },
      { id: 'D', text: 'Amazon Route 53' }
    ],
    correctOptionId: 'B',
    explanation: 'Amazon Elastic Compute Cloud (EC2) provides secure and resizable compute capacity via virtual machines in the cloud.'
  },

  // ==========================================
  // SECTION 12: BASIC AI & MACHINE LEARNING
  // ==========================================
  {
    questionId: 'Q-095',
    prompt: 'Which branch of machine learning trains models using datasets that contain input features mapped to known target labels?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'Unsupervised Learning' },
      { id: 'B', text: 'Supervised Learning' },
      { id: 'C', text: 'Reinforcement Learning' },
      { id: 'D', text: 'Heuristic Clustering' }
    ],
    correctOptionId: 'B',
    explanation: 'Supervised learning trains models on labeled input-output pairs to predict outcomes for future unseen inputs.'
  },
  {
    questionId: 'Q-096',
    prompt: 'When a machine learning model achieves 99.9% accuracy on training data but performs poorly on new test data, what issue is present?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'Underfitting' },
      { id: 'B', text: 'Overfitting' },
      { id: 'C', text: 'Data Imbalance' },
      { id: 'D', text: 'Gradient Vanishing' }
    ],
    correctOptionId: 'B',
    explanation: 'Overfitting occurs when a model memorizes noise in the training set instead of learning generalizable patterns.'
  },
  {
    questionId: 'Q-097',
    prompt: 'In predictive modeling, Classification tasks predict discrete categories, whereas Regression tasks predict continuous numerical quantities.',
    questionType: 'TRUE_FALSE',
    difficulty: 'EASY',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'A',
    explanation: 'True. Classification predicts qualitative labels (e.g. spam/ham); Regression predicts continuous numbers (e.g. house price).'
  },
  {
    questionId: 'Q-098',
    prompt: 'A deep neural network can learn complex non-linear relationships even if all of its activation functions are purely linear.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'True' },
      { id: 'B', text: 'False' },
      { id: 'C', text: 'N/A' },
      { id: 'D', text: 'N/A' }
    ],
    correctOptionId: 'B',
    explanation: 'False. A composition of linear functions collapses into a single linear transformation; non-linear activations (like ReLU) are vital.'
  },
  {
    questionId: 'Q-099',
    prompt: 'An e-commerce company wants to discover natural clusters of customer purchasing behaviors without any predefined tags or labels. Which algorithm should they apply?',
    questionType: 'SCENARIO',
    difficulty: 'MEDIUM',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'Linear Regression' },
      { id: 'B', text: 'K-Means Clustering' },
      { id: 'C', text: 'Binary Logistic Regression' },
      { id: 'D', text: 'Decision Tree Classifier' }
    ],
    correctOptionId: 'B',
    explanation: 'K-Means is an unsupervised clustering algorithm that groups unlabeled data into distinct clusters based on feature similarity.'
  },
  {
    questionId: 'Q-100',
    prompt: 'What does the acronym NLP stand for in Artificial Intelligence and Machine Learning?',
    questionType: 'MCQ',
    difficulty: 'EASY',
    topic: 'AI/ML',
    options: [
      { id: 'A', text: 'Natural Language Processing' },
      { id: 'B', text: 'Network Layer Protocol' },
      { id: 'C', text: 'Neural Logic Programming' },
      { id: 'D', text: 'Non-Linear Prediction' }
    ],
    correctOptionId: 'A',
    explanation: 'NLP (Natural Language Processing) is the field of AI focused on enabling computers to understand and generate human language.'
  }
];

/**
 * Comprehensive Seed Data for Corollary
 * Launch Subject: Linear Algebra
 * Contains 10 Chapters, 28 Subtopics, 6 Quiz Questions, and 56+ Curated Resources
 */

const SUBJECT = {
  subject_id: 1,
  name: 'Linear Algebra',
  tagline: 'Vectors, transformations, eigen-spaces, and deep geometric intuition.'
};

const CHAPTERS = [
  { chapter_id: 1, subject_id: 1, name: 'Foundations: Vectors and Geometric Spaces', sort_order: 1 },
  { chapter_id: 2, subject_id: 1, name: 'Linear Combinations, Span, and Basis', sort_order: 2 },
  { chapter_id: 3, subject_id: 1, name: 'Linear Transformations and Matrix Multiplication', sort_order: 3 },
  { chapter_id: 4, subject_id: 1, name: 'Systems of Equations and Gaussian Elimination', sort_order: 4 },
  { chapter_id: 5, subject_id: 1, name: 'Subspaces: Column Space, Null Space, and Rank', sort_order: 5 },
  { chapter_id: 6, subject_id: 1, name: 'Orthogonality, Projections, and Gram-Schmidt', sort_order: 6 },
  { chapter_id: 7, subject_id: 1, name: 'Determinants and Geometric Volume Scaling', sort_order: 7 },
  { chapter_id: 8, subject_id: 1, name: 'Eigenvalues, Eigenvectors, and Diagonalization', sort_order: 8 },
  { chapter_id: 9, subject_id: 1, name: 'Symmetric Matrices and Singular Value Decomposition (SVD)', sort_order: 9 },
  { chapter_id: 10, subject_id: 1, name: 'Horizons: Connections to Calculus, Statistics, and Open Problems', sort_order: 10 }
];

const SUBTOPICS = [
  // Chapter 1
  { subtopic_id: 1, name: 'What is a Vector?', chapter_id: 1, sort_order: 1, description: 'Geometric arrows vs ordered lists of numbers vs algebraic axioms.' },
  { subtopic_id: 2, name: 'Vector Operations & Dot Products', chapter_id: 1, sort_order: 2, description: 'Vector addition, scalar multiplication, and geometric meaning of dot product.' },
  
  // Chapter 2
  { subtopic_id: 3, name: 'Linear Combinations & Span', chapter_id: 2, sort_order: 1, description: 'Mixing vectors with scalars and understanding the entire space spanned.' },
  { subtopic_id: 4, name: 'Linear Independence & Dimension', chapter_id: 2, sort_order: 2, description: 'Redundant directions, minimal spanning sets, and dimension.' },
  { subtopic_id: 5, name: 'Basis & Coordinate Systems', chapter_id: 2, sort_order: 3, description: 'Choosing a coordinate frame and changing views.' },

  // Chapter 3
  { subtopic_id: 6, name: 'Linear Transformations', chapter_id: 3, sort_order: 1, description: 'Functions that keep grid lines parallel and evenly spaced.' },
  { subtopic_id: 7, name: 'Matrix as a Transformation', chapter_id: 3, sort_order: 2, description: 'How columns of a matrix describe where basis vectors land.' },
  { subtopic_id: 8, name: 'Matrix Multiplication as Composition', chapter_id: 3, sort_order: 3, description: 'Applying one transformation after another.' },

  // Chapter 4
  { subtopic_id: 9, name: 'Systems of Linear Equations', chapter_id: 4, sort_order: 1, description: 'Hyperplanes intersecting: geometry of row picture vs column picture.' },
  { subtopic_id: 10, name: 'Gaussian Elimination & Echelon Form', chapter_id: 4, sort_order: 2, description: 'Row operations, pivots, and finding solutions algorithmically.' },
  { subtopic_id: 11, name: 'Matrix Inverses', chapter_id: 4, sort_order: 3, description: 'Undoing transformations and conditions for invertibility.' },

  // Chapter 5
  { subtopic_id: 12, name: 'Column Space & Range', chapter_id: 5, sort_order: 1, description: 'All possible outputs of a matrix transformation.' },
  { subtopic_id: 13, name: 'Null Space & Kernel', chapter_id: 5, sort_order: 2, description: 'All vectors squeezed to zero by a matrix.' },
  { subtopic_id: 14, name: 'Rank-Nullity Theorem', chapter_id: 5, sort_order: 3, description: 'The fundamental dimension trade-off of transformations.' },

  // Chapter 6
  { subtopic_id: 15, name: 'Orthogonal Vectors & Subspaces', chapter_id: 6, sort_order: 1, description: 'Perpendicularity in higher dimensions and orthogonal complements.' },
  { subtopic_id: 16, name: 'Projections & Least Squares', chapter_id: 6, sort_order: 2, description: 'Finding the closest vector in a subspace and fitting data lines.' },
  { subtopic_id: 17, name: 'Gram-Schmidt Process & QR Decomposition', chapter_id: 6, sort_order: 3, description: 'Constructing orthonormal bases systematically.' },

  // Chapter 7
  { subtopic_id: 18, name: 'Determinants: Geometric Meaning', chapter_id: 7, sort_order: 1, description: 'How area and volume scale under linear transformations, plus orientation.' },
  { subtopic_id: 19, name: 'Properties & Computation of Determinants', chapter_id: 7, sort_order: 2, description: 'Row swaps, linearity, and triangular matrices.' },

  // Chapter 8
  { subtopic_id: 20, name: 'Eigenvectors & Eigenvalues: Visualizing Invariant Lines', chapter_id: 8, sort_order: 1, description: 'Vectors that only get scaled without changing directional line.' },
  { subtopic_id: 21, name: 'Characteristic Equation', chapter_id: 8, sort_order: 2, description: 'Finding roots of det(A - lambda*I) = 0.' },
  { subtopic_id: 22, name: 'Diagonalization & Powers of Matrices', chapter_id: 8, sort_order: 3, description: 'Transforming to the eigenbasis to compute matrix powers rapidly.' },

  // Chapter 9
  { subtopic_id: 23, name: 'Spectral Theorem for Symmetric Matrices', chapter_id: 9, sort_order: 1, description: 'Why real symmetric matrices always have orthogonal eigenvectors.' },
  { subtopic_id: 24, name: 'Singular Value Decomposition (SVD)', chapter_id: 9, sort_order: 2, description: 'Factoring any matrix into rotation-stretch-rotation.' },
  { subtopic_id: 25, name: 'Principal Component Analysis (PCA) Foundations', chapter_id: 9, sort_order: 3, description: 'Finding directions of maximal variance in high dimensions.' },

  // Chapter 10
  { subtopic_id: 26, name: 'Linear Algebra in Multivariable Calculus', chapter_id: 10, sort_order: 1, description: 'The Jacobian matrix as the best local linear approximation of nonlinear surfaces.' },
  { subtopic_id: 27, name: 'Linear Algebra in Statistics & Covariance', chapter_id: 10, sort_order: 2, description: 'Covariance matrices, multivariate normal distributions, and projections.' },
  { subtopic_id: 28, name: 'Famous Open Problems & Unsolved Conjectures', chapter_id: 10, sort_order: 3, description: 'Matrix multiplication complexity (Strassen, galactic algorithms) and spectral graph conjectures.' }
];

const QUIZ_QUESTIONS = [
  {
    question_id: 1,
    question_text: 'Geometric Intuition vs Symbolic Proofs',
    sort_order: 1,
    low_label: 'Pure Visual & Intuitive',
    high_label: 'Formal Proofs & Axioms',
    description: 'Do you prefer visual animations and geometric reasoning, or rigorous epsilons and algebraic proofs?'
  },
  {
    question_id: 2,
    question_text: 'Applied Code vs Pure Math',
    sort_order: 2,
    low_label: 'Hands-on Code & Algorithms',
    high_label: 'Pure Mathematical Beauty',
    description: 'Do you prefer implementing algorithms in Python/NumPy and seeing real applications, or abstract structural theory?'
  },
  {
    question_id: 3,
    question_text: 'Connection to Calculus',
    sort_order: 3,
    low_label: 'Minimal / Skip',
    high_label: 'Deep Dive into Multivariable Links',
    description: 'How excited are you to see how Linear Algebra powers gradients, Jacobians, and continuous vector fields?'
  },
  {
    question_id: 4,
    question_text: 'Connection to Statistics & Data',
    sort_order: 4,
    low_label: 'Minimal / Skip',
    high_label: 'High Emphasis on Data Science & ML',
    description: 'How excited are you to explore covariance matrices, PCA, high-dimensional projections, and machine learning?'
  },
  {
    question_id: 5,
    question_text: 'Interactive Sims & Games',
    sort_order: 5,
    low_label: 'Standard Reading & Lectures',
    high_label: 'Interactive Sandboxes & Play',
    description: 'Do you enjoy playing with interactive simulations, geometric sandbox toys, and math puzzles?'
  },
  {
    question_id: 6,
    question_text: 'History & Famous Open Problems',
    sort_order: 6,
    low_label: 'Focus Strictly on Mechanics',
    high_label: 'Love Stories & Unsolved Conjectures',
    description: 'Do you enjoy mathematical history, the eccentric minds behind the ideas, and famous unsolved conjectures?'
  }
];

const RESOURCES = [
  // Subtopic 1: What is a Vector?
  {
    resource_id: 1,
    title: 'Essence of Linear Algebra: Vectors, What Even Are They?',
    url: 'https://www.youtube.com/watch?v=fNk_zzaMoSs',
    type: 'video',
    description: 'A deep geometric perspective on what vectors mean physics-wise, computer science-wise, and mathematician-wise.',
    source_name: '3Blue1Brown',
    minutes: 10,
    difficulty: 1,
    subtopic_ids: [1]
  },
  {
    resource_id: 2,
    title: 'PhET Vector Addition Interactive Sandbox',
    url: 'https://phet.colorado.edu/en/simulations/vector-addition',
    type: 'simulation',
    description: 'Drag and compose vectors in 2D space, experiment with scalar multiplication, and inspect components visually.',
    source_name: 'PhET Interactive Simulations',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [1]
  },
  {
    resource_id: 3,
    title: 'Vector Arithmetic: From Euclidean Arrows to Abstract Tuples',
    url: 'https://betterexplained.com/articles/vector-calculus-understanding-the-gradient/',
    type: 'article',
    description: 'Intuitive analogies for thinking about vectors without getting bogged down in rigid coordinate definitions.',
    source_name: 'BetterExplained',
    minutes: 12,
    difficulty: 2,
    subtopic_ids: [1]
  },

  // Subtopic 2: Vector Operations & Dot Products
  {
    resource_id: 4,
    title: 'Dot Products and Duality: The Projection Masterclass',
    url: 'https://www.youtube.com/watch?v=LyGKycYT2v0',
    type: 'video',
    description: 'Why the dot product calculates directional projection and connects directly to 1x2 linear transformations.',
    source_name: '3Blue1Brown',
    minutes: 14,
    difficulty: 2,
    subtopic_ids: [2]
  },
  {
    resource_id: 5,
    title: 'Interactive Geometric Dot Product & Angle Visualizer',
    url: 'https://www.desmos.com/geometry',
    type: 'simulation',
    description: 'Interactive live canvas showing dynamic projections, cosine scaling, and orthogonality in real time.',
    source_name: 'Desmos',
    minutes: 12,
    difficulty: 1,
    subtopic_ids: [2]
  },

  // Subtopic 3: Linear Combinations & Span
  {
    resource_id: 6,
    title: 'Linear Combinations, Span, and Basis Vectors',
    url: 'https://www.youtube.com/watch?v=k7RM-ot2NWY',
    type: 'video',
    description: 'Mixing vectors using scalar knobs to span 1D lines, 2D planes, and all of 3D space.',
    source_name: '3Blue1Brown',
    minutes: 10,
    difficulty: 1,
    subtopic_ids: [3]
  },
  {
    resource_id: 7,
    title: 'Interactive 3D Vector Span Sandbox',
    url: 'https://www.geogebra.org/3d',
    type: 'simulation',
    description: 'Manipulate two 3D vectors with live sliders and watch the resulting 2D plane tilt and stretch through space.',
    source_name: 'GeoGebra 3D',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [3]
  },

  // Subtopic 4: Linear Independence & Dimension
  {
    resource_id: 8,
    title: 'Linear Independence, Basis, and Dimension',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-9-independence-basis-and-dimension/',
    type: 'lecture',
    description: 'Gilbert Strang explains redundant vectors, span efficiency, and the true meaning of geometric dimension.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 45,
    difficulty: 3,
    subtopic_ids: [4]
  },
  {
    resource_id: 9,
    title: 'Linear Independence Geometric Puzzles',
    url: 'https://brilliant.org/courses/linear-algebra/',
    type: 'game',
    description: 'Interactive puzzle set challenging you to determine if vector sets form spanning sets or introduce redundant dimensions.',
    source_name: 'Brilliant Math',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [4]
  },

  // Subtopic 5: Basis & Coordinate Systems
  {
    resource_id: 10,
    title: 'Change of Basis: Shifting Perspectives in Geometry',
    url: 'https://www.youtube.com/watch?v=P2LTAUO1TdA',
    type: 'video',
    description: 'How to translate vectors and matrices between two observers using different coordinate systems.',
    source_name: '3Blue1Brown',
    minutes: 13,
    difficulty: 3,
    subtopic_ids: [5]
  },
  {
    resource_id: 11,
    title: 'Basis Exploration in Interactive 3D',
    url: 'http://immersivemath.com/ila/ch06_basis/ch06.html',
    type: 'simulation',
    description: 'WebGL interactive text allowing rotation and coordinate frame transformation with draggable basis axes.',
    source_name: 'Immersive Linear Algebra',
    minutes: 18,
    difficulty: 2,
    subtopic_ids: [5]
  },

  // Subtopic 6: Linear Transformations
  {
    resource_id: 12,
    title: 'Linear Transformations and Matrices: Grid Morphing',
    url: 'https://www.youtube.com/watch?v=kYB8IZa5AuE',
    type: 'video',
    description: 'Transforming 2D space: why linear maps keep grid lines parallel and evenly spaced, and keep the origin fixed.',
    source_name: '3Blue1Brown',
    minutes: 11,
    difficulty: 2,
    subtopic_ids: [6]
  },
  {
    resource_id: 13,
    title: 'Interactive 2D Matrix Grid Morphing Sandbox',
    url: 'https://www.desmos.com/matrix',
    type: 'simulation',
    description: 'Input coefficients [[a, b], [c, d]] and watch the unit square stretch, shear, reflect, and rotate dynamically.',
    source_name: 'Desmos Matrix',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [6]
  },

  // Subtopic 7: Matrix as a Transformation
  {
    resource_id: 14,
    title: 'Columns as Landing Spots: Demystifying Matrix Notation',
    url: 'https://betterexplained.com/articles/linear-algebra-guide/',
    type: 'article',
    description: 'Why you only ever need to know where unit basis vectors i-hat and j-hat land to know where everything lands.',
    source_name: 'BetterExplained',
    minutes: 14,
    difficulty: 2,
    subtopic_ids: [7]
  },
  {
    resource_id: 15,
    title: '3D Matrix Transformations in WebGL',
    url: 'http://immersivemath.com/ila/ch07_transformations/ch07.html',
    type: 'simulation',
    description: 'Hands-on 3D manipulation of spatial transformations, tracking unit cube deformation in real-time.',
    source_name: 'Immersive Linear Algebra',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [7]
  },

  // Subtopic 8: Matrix Multiplication as Composition
  {
    resource_id: 16,
    title: 'Matrix Multiplication as Composition of Transformations',
    url: 'https://www.youtube.com/watch?v=XkY2DOUCWMU',
    type: 'video',
    description: 'Why matrix multiplication is defined the strange way it is: applying one geometric transformation after another.',
    source_name: '3Blue1Brown',
    minutes: 10,
    difficulty: 2,
    subtopic_ids: [8]
  },
  {
    resource_id: 17,
    title: 'The Non-Commutative Universe: Why AB ≠ BA',
    url: 'https://www.quantamagazine.org/the-matrix-multiplication-mystery/',
    type: 'article',
    description: 'Explaining why the order of geometric transformations matters through visual rotational examples and physics.',
    source_name: 'Quanta Magazine',
    minutes: 14,
    difficulty: 2,
    subtopic_ids: [8]
  },

  // Subtopic 9: Systems of Linear Equations
  {
    resource_id: 18,
    title: 'The Geometry of Linear Equations: Row vs Column Picture',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-1-the-geometry-of-linear-equations/',
    type: 'lecture',
    description: 'Gilbert Strang introduces the row picture (hyperplanes intersecting) vs column picture (linear combination of columns).',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 40,
    difficulty: 2,
    subtopic_ids: [9]
  },
  {
    resource_id: 19,
    title: 'Hyperplanes Intersecting in 3D Space',
    url: 'https://www.geogebra.org/m/systems-linear',
    type: 'simulation',
    description: 'Rotate intersecting planes in 3D to see unique solutions, parallel planes (no solution), and line intersections.',
    source_name: 'GeoGebra',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [9]
  },

  // Subtopic 10: Gaussian Elimination & Echelon Form
  {
    resource_id: 20,
    title: 'Elimination with Matrices & Pivots',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-2-elimination-with-matrices/',
    type: 'lecture',
    description: 'Row operations translated into elimination matrix multipliers E_ij and algorithmic reduction to echelon form.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 42,
    difficulty: 3,
    subtopic_ids: [10]
  },
  {
    resource_id: 21,
    title: 'Interactive Step-by-Step Row Reduction Workbench',
    url: 'https://matrixcalc.org/en/slu.html',
    type: 'simulation',
    description: 'Perform row swaps, scalar additions, and watch the matrix transform through pivots into reduced row echelon form.',
    source_name: 'MatrixCalc',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [10]
  },

  // Subtopic 11: Matrix Inverses
  {
    resource_id: 22,
    title: 'Inverse Matrices, Column Space and Null Space',
    url: 'https://www.youtube.com/watch?v=uQhTuRlWM3E',
    type: 'video',
    description: 'Undoing transformations: when does an inverse exist, and what happens geometrically when a matrix squishes space?',
    source_name: '3Blue1Brown',
    minutes: 12,
    difficulty: 2,
    subtopic_ids: [11]
  },
  {
    resource_id: 23,
    title: 'Singular Transformations and Information Loss',
    url: 'https://distill.pub/',
    type: 'article',
    description: 'Understanding non-invertibility as irreversible projection and dimensional collapse.',
    source_name: 'Distill.pub',
    minutes: 16,
    difficulty: 3,
    subtopic_ids: [11]
  },

  // Subtopic 12: Column Space & Range
  {
    resource_id: 24,
    title: 'The Four Fundamental Subspaces of Linear Algebra',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-10-the-four-fundamental-subspaces/',
    type: 'lecture',
    description: 'Prof. Strang unveils the most beautiful diagram in linear algebra connecting column space and row space.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 48,
    difficulty: 3,
    subtopic_ids: [12]
  },
  {
    resource_id: 25,
    title: 'Visualizing Column Space as Reachable Vector Output',
    url: 'http://immersivemath.com/ila/ch08_subspaces/ch08.html',
    type: 'simulation',
    description: 'Interactive demonstration of the subspace spanned by columns and testing if b lives in C(A).',
    source_name: 'Immersive Linear Algebra',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [12]
  },

  // Subtopic 13: Null Space & Kernel
  {
    resource_id: 26,
    title: 'Solving Ax = 0: Pivot Variables and Special Solutions',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-7-solving-ax-0-pivot-variables-special-solutions/',
    type: 'lecture',
    description: 'Finding the kernel: vectors sent to the zero vector by matrix transformation and finding free variable bases.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 45,
    difficulty: 3,
    subtopic_ids: [13]
  },
  {
    resource_id: 27,
    title: 'The Squeezed Dimensions: Developing Null Space Intuition',
    url: 'https://betterexplained.com/',
    type: 'article',
    description: 'Intuitive mental models for null space as shadows and hidden degrees of freedom.',
    source_name: 'BetterExplained',
    minutes: 14,
    difficulty: 2,
    subtopic_ids: [13]
  },

  // Subtopic 14: Rank-Nullity Theorem
  {
    resource_id: 28,
    title: 'The Fundamental Theorem of Linear Algebra',
    url: 'https://www.jstor.org/stable/2324660',
    type: 'paper',
    description: 'Gilbert Strang’s seminal 1993 paper outlining the orthogonality and dimensional balance of the 4 subspaces.',
    source_name: 'The American Mathematical Monthly',
    minutes: 30,
    difficulty: 4,
    subtopic_ids: [14]
  },
  {
    resource_id: 29,
    title: 'Conservation of Dimensions: The Interactive Dimension Balancer',
    url: 'https://www.desmos.com/calculator',
    type: 'simulation',
    description: 'Toy simulating dimension conservation: rank(A) + nullity(A) = n across diverse matrix shapes.',
    source_name: 'Desmos Sandbox',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [14]
  },

  // Subtopic 15: Orthogonal Vectors & Subspaces
  {
    resource_id: 30,
    title: 'Orthogonal Vectors and Subspaces: The Big Picture',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-14-orthogonal-vectors-and-subspaces/',
    type: 'lecture',
    description: 'Why the null space is the orthogonal complement of the row space: N(A) = C(A^T) perp.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 45,
    difficulty: 3,
    subtopic_ids: [15]
  },
  {
    resource_id: 31,
    title: 'Perpendicularity in High-Dimensional Euclidean Spaces',
    url: 'https://www.quantamagazine.org/',
    type: 'article',
    description: 'How high-dimensional geometry behaves counter-intuitively: why random high-dimensional vectors are almost always orthogonal.',
    source_name: 'Quanta Magazine',
    minutes: 16,
    difficulty: 3,
    subtopic_ids: [15]
  },

  // Subtopic 16: Projections & Least Squares
  {
    resource_id: 32,
    title: 'Projections onto Subspaces & Least Squares Approximations',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-15-projections-onto-subspaces/',
    type: 'lecture',
    description: 'Deriving the normal equation A^T A x_hat = A^T b using geometric projection and solving overdetermined systems.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 48,
    difficulty: 3,
    subtopic_ids: [16]
  },
  {
    resource_id: 33,
    title: 'Interactive Least Squares Regression Line Fitter',
    url: 'https://phet.colorado.edu/en/simulations/least-squares-regress',
    type: 'simulation',
    description: 'Move data points and see squared residual errors minimize in real-time as the projection vector aligns.',
    source_name: 'PhET Interactive Simulations',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [16]
  },

  // Subtopic 17: Gram-Schmidt Process & QR Decomposition
  {
    resource_id: 34,
    title: 'Orthogonal Matrices and Gram-Schmidt',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-17-orthogonal-matrices-and-gram-schmidt/',
    type: 'lecture',
    description: 'Constructing orthonormal bases Q using vector projection subtractions and factoring A = QR.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 47,
    difficulty: 3,
    subtopic_ids: [17]
  },
  {
    resource_id: 35,
    title: 'Gram-Schmidt Geometric Vector Stripper in 3D',
    url: 'https://www.geogebra.org/m/gram-schmidt',
    type: 'simulation',
    description: 'Watch three non-orthogonal vectors get progressively projected, stripped, and normalized into an orthonormal triad.',
    source_name: 'GeoGebra',
    minutes: 18,
    difficulty: 3,
    subtopic_ids: [17]
  },

  // Subtopic 18: Determinants: Geometric Meaning
  {
    resource_id: 36,
    title: 'The Determinant: Geometric Scaling Factor of Space',
    url: 'https://www.youtube.com/watch?v=Ip3X9LOh2dk',
    type: 'video',
    description: 'Why the determinant measures area and volume scaling, and what negative determinants tell you about orientation inversion.',
    source_name: '3Blue1Brown',
    minutes: 10,
    difficulty: 2,
    subtopic_ids: [18]
  },
  {
    resource_id: 37,
    title: 'Interactive Parallelepiped Volume Explorer',
    url: 'http://immersivemath.com/ila/ch05_determinants/ch05.html',
    type: 'simulation',
    description: 'Drag 3D vertices and observe the signed volume of the spanned parallelepiped match det(A).',
    source_name: 'Immersive Linear Algebra',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [18]
  },

  // Subtopic 19: Properties & Computation of Determinants
  {
    resource_id: 38,
    title: 'Properties of Determinants & Cofactor Formulas',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-18-properties-of-determinants/',
    type: 'lecture',
    description: 'The 3 fundamental axioms of determinants (det(I)=1, row swap sign flip, linearity) and deriving all other properties.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 48,
    difficulty: 3,
    subtopic_ids: [19]
  },
  {
    resource_id: 39,
    title: 'Fast Determinants via Triangular Pivots',
    url: 'https://mathworld.wolfram.com/Determinant.html',
    type: 'article',
    description: 'Why computing determinants via Gaussian elimination is O(n^3) while cofactor expansion blows up at O(n!).',
    source_name: 'Wolfram MathWorld',
    minutes: 14,
    difficulty: 3,
    subtopic_ids: [19]
  },

  // Subtopic 20: Eigenvectors & Eigenvalues: Visualizing Invariant Lines
  {
    resource_id: 40,
    title: 'Eigenvectors and Eigenvalues: Essence of Linear Algebra',
    url: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
    type: 'video',
    description: 'What happens to vectors during a transformation: invariant axes that only get scaled without being knocked off their span.',
    source_name: '3Blue1Brown',
    minutes: 17,
    difficulty: 2,
    subtopic_ids: [20]
  },
  {
    resource_id: 41,
    title: 'Eigenvectors Explained Visually & Interactively',
    url: 'https://setosa.io/ev/eigenvectors-and-eigenvalues/',
    type: 'simulation',
    description: 'Interactive vector rotation tool allowing you to search for the invariant directional lines where Av = lambda v.',
    source_name: 'Setosa.io (Victor Powell)',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [20]
  },
  {
    resource_id: 42,
    title: 'Eigenvector Hunt Game: Catch the Scaling Axes',
    url: 'https://setosa.io/ev/',
    type: 'game',
    description: 'Geometric challenge game where you rotate test vectors until finding the invariant eigenvectors of randomized matrices.',
    source_name: 'Setosa Interactive Games',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [20]
  },

  // Subtopic 21: Characteristic Equation
  {
    resource_id: 43,
    title: 'The Characteristic Equation: det(A - lambda*I) = 0',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-21-eigenvalues-and-eigenvectors/',
    type: 'lecture',
    description: 'Transforming the search for invariant vectors into finding roots of the characteristic polynomial.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 50,
    difficulty: 3,
    subtopic_ids: [21]
  },
  {
    resource_id: 44,
    title: 'Complex Eigenvalues: When Matrices Rotate Space',
    url: 'https://betterexplained.com/articles/understanding-why-complex-multiplication-works/',
    type: 'article',
    description: 'What does it mean when roots are imaginary? Visualizing complex eigenvalues as scaling combined with continuous rotation.',
    source_name: 'BetterExplained',
    minutes: 15,
    difficulty: 3,
    subtopic_ids: [21]
  },

  // Subtopic 22: Diagonalization & Powers of Matrices
  {
    resource_id: 45,
    title: 'Diagonalization and Powers of A: Rapid State Transitions',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-22-diagonalization-and-powers-of-a/',
    type: 'lecture',
    description: 'Factoring A = S Lambda S^-1 to compute high matrix powers A^k and solve systems of difference equations.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 48,
    difficulty: 3,
    subtopic_ids: [22]
  },
  {
    resource_id: 46,
    title: 'Markov Chains and Steady State Eigenvectors',
    url: 'https://seeing-theory.brown.edu/',
    type: 'simulation',
    description: 'Interactive transition matrix model showing convergence to lambda = 1 stationary distribution.',
    source_name: 'Seeing Theory (Brown University)',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [22]
  },

  // Subtopic 23: Spectral Theorem for Symmetric Matrices
  {
    resource_id: 47,
    title: 'Symmetric Matrices and Positive Definiteness',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-25-symmetric-matrices-and-positive-definiteness/',
    type: 'lecture',
    description: 'Why real symmetric matrices (A = A^T) always possess completely real eigenvalues and orthogonal eigenvectors.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 45,
    difficulty: 4,
    subtopic_ids: [23]
  },
  {
    resource_id: 48,
    title: 'The Geometric Magic of the Spectral Theorem',
    url: 'https://www.math3ma.com/blog/the-spectral-theorem-for-matrices',
    type: 'article',
    description: 'Tai-Danae Bradley explains why symmetric matrices simply stretch space along mutually perpendicular axes.',
    source_name: 'Math3ma',
    minutes: 16,
    difficulty: 3,
    subtopic_ids: [23]
  },

  // Subtopic 24: Singular Value Decomposition (SVD)
  {
    resource_id: 49,
    title: 'Singular Value Decomposition (SVD): Mathematical Foundations',
    url: 'https://www.youtube.com/watch?v=gXbThCXjZFM',
    type: 'video',
    description: 'Factoring any arbitrary matrix into rotation U, diagonal stretching Sigma, and rotation V^T.',
    source_name: 'Prof. Steve Brunton (UW)',
    minutes: 22,
    difficulty: 3,
    subtopic_ids: [24]
  },
  {
    resource_id: 50,
    title: 'Interactive SVD Matrix Morphing & Image Compression Toy',
    url: 'https://setosa.io/ev/singular-value-decomposition/',
    type: 'simulation',
    description: 'Interactive tool visualizing circle-to-ellipse mapping under SVD and rank-k image compression approximations.',
    source_name: 'Setosa.io',
    minutes: 18,
    difficulty: 2,
    subtopic_ids: [24]
  },
  {
    resource_id: 51,
    title: 'A Geometric Review of Linear Algebra and SVD',
    url: 'https://arxiv.org/abs/1404.1100',
    type: 'paper',
    description: 'Seminal tutorial paper detailing the geometric intuition of SVD and generalized pseudo-inverses.',
    source_name: 'arXiv:1404.1100',
    minutes: 25,
    difficulty: 4,
    subtopic_ids: [24]
  },

  // Subtopic 25: Principal Component Analysis (PCA) Foundations
  {
    resource_id: 52,
    title: 'Principal Component Analysis Explained Visually',
    url: 'https://setosa.io/ev/principal-component-analysis/',
    type: 'simulation',
    description: 'Interactive 2D and 3D point cloud visualizer showing variance maximization along dominant eigenvectors.',
    source_name: 'Setosa.io (Victor Powell)',
    minutes: 18,
    difficulty: 2,
    subtopic_ids: [25]
  },
  {
    resource_id: 53,
    title: 'Hands-on PCA: From Covariance to Eigen-Directions',
    url: 'https://github.com/rasbt/python-machine-learning-book',
    type: 'problem_set',
    description: 'Hands-on notebook walking through computing eigenvectors of covariance matrices for dimensionality reduction.',
    source_name: 'Sebastian Raschka (Python ML)',
    minutes: 30,
    difficulty: 3,
    subtopic_ids: [25]
  },

  // Subtopic 26: Linear Algebra in Multivariable Calculus
  {
    resource_id: 54,
    title: 'The Jacobian Matrix: Best Local Linear Approximation',
    url: 'https://www.youtube.com/watch?v=bohL918kCdQ',
    type: 'video',
    description: 'Zooming into curved multidimensional surfaces until they look flat: why the Jacobian is the local linear map.',
    source_name: 'Khan Academy / 3Blue1Brown',
    minutes: 15,
    difficulty: 3,
    subtopic_ids: [26]
  },
  {
    resource_id: 55,
    title: 'Interactive 3D Vector Fields and Differential Forms',
    url: 'https://www.desmos.com/3d',
    type: 'simulation',
    description: 'Explore 3D curl, divergence, and continuous linear approximations in an interactive 3D web sandbox.',
    source_name: 'Desmos 3D Sandbox',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [26]
  },

  // Subtopic 27: Linear Algebra in Statistics & Covariance
  {
    resource_id: 56,
    title: 'Covariance Matrices as Geometric Ellipsoids',
    url: 'https://distill.pub/2019/visual-exploration-gaussian-processes/',
    type: 'article',
    description: 'Visualizing multivariate covariance: how data spreads, why covariance matrices are positive semi-definite, and Mahalanobis distance.',
    source_name: 'Distill.pub',
    minutes: 20,
    difficulty: 3,
    subtopic_ids: [27]
  },
  {
    resource_id: 57,
    title: 'Multivariate Normal Distributions and Linear Filters',
    url: 'https://seeing-theory.brown.edu/probability-distributions/index.html#section3',
    type: 'simulation',
    description: 'Interactive visualizer showing how linear transformations shape Gaussian probability density ellipsoids.',
    source_name: 'Seeing Theory (Brown University)',
    minutes: 18,
    difficulty: 2,
    subtopic_ids: [27]
  },

  // Subtopic 28: Famous Open Problems & Unsolved Conjectures
  {
    resource_id: 58,
    title: 'The Matrix Multiplication Mystery: Can We Multiply in O(n^2)?',
    url: 'https://www.quantamagazine.org/new-matrix-multiplication-speed-record-20231122/',
    type: 'unsolved_problem',
    description: 'From Strassen’s algorithm down to omega ≈ 2.37: the decades-long race for the optimal matrix multiplication exponent.',
    source_name: 'Quanta Magazine',
    minutes: 18,
    difficulty: 4,
    subtopic_ids: [28]
  },
  {
    resource_id: 59,
    title: 'The Strassen Algorithm and Galactic Algorithms',
    url: 'https://www.youtube.com/watch?v=0oJyNmHexdQ',
    type: 'video',
    description: 'Deep dive into 7 multiplications instead of 8, recursive tensor decompositions, and algorithms only fast for galactic matrices.',
    source_name: 'Reducible',
    minutes: 16,
    difficulty: 3,
    subtopic_ids: [28]
  },
  {
    resource_id: 60,
    title: 'The Kadison-Singer Problem: Bounding Linear Operator Discrepancies',
    url: 'https://arxiv.org/abs/1306.3969',
    type: 'paper',
    description: 'The landmark resolution of a 1959 conjecture in quantum mechanics and spectral graph theory using interlacing polynomials.',
    source_name: 'Marcus, Spielman, Srivastava (Annals of Math)',
    minutes: 35,
    difficulty: 5,
    subtopic_ids: [28]
  }
];

module.exports = {
  SUBJECT,
  CHAPTERS,
  SUBTOPICS,
  QUIZ_QUESTIONS,
  RESOURCES
};

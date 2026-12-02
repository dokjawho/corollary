/**
 * Seed data and catalog for Corollary. Launch subject: Linear Algebra.
 * 12 chapters, 35 subtopics, 6 quiz questions, 85 resources.
 *
 * This file is the master list. On boot, db.js seeds an empty database from it and
 * syncs an existing one (adds new rows, fixes links, removes RETIRED_URLS). Links are
 * compared with normalizeUrl.js, so the same page never appears twice.
 * Chapter 11 has sort_order 0 on purpose: it is shown first.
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
  { chapter_id: 10, subject_id: 1, name: 'Horizons: Connections to Calculus, Statistics, and Open Problems', sort_order: 10 },
  { chapter_id: 11, subject_id: 1, name: 'Start Here: Full Courses and Textbooks', sort_order: 0 },
  { chapter_id: 12, subject_id: 1, name: 'Applications and Landmark Papers', sort_order: 11 }
];

const SUBTOPICS = [
  { subtopic_id: 1, name: 'What is a Vector?', chapter_id: 1, sort_order: 1, description: 'Geometric arrows vs ordered lists of numbers vs algebraic axioms.' },
  { subtopic_id: 2, name: 'Vector Operations & Dot Products', chapter_id: 1, sort_order: 2, description: 'Vector addition, scalar multiplication, and geometric meaning of dot product.' },
  { subtopic_id: 3, name: 'Linear Combinations & Span', chapter_id: 2, sort_order: 1, description: 'Mixing vectors with scalars and understanding the entire space spanned.' },
  { subtopic_id: 4, name: 'Linear Independence & Dimension', chapter_id: 2, sort_order: 2, description: 'Redundant directions, minimal spanning sets, and dimension.' },
  { subtopic_id: 5, name: 'Basis & Coordinate Systems', chapter_id: 2, sort_order: 3, description: 'Choosing a coordinate frame and changing views.' },
  { subtopic_id: 6, name: 'Linear Transformations', chapter_id: 3, sort_order: 1, description: 'Functions that keep grid lines parallel and evenly spaced.' },
  { subtopic_id: 7, name: 'Matrix as a Transformation', chapter_id: 3, sort_order: 2, description: 'How columns of a matrix describe where basis vectors land.' },
  { subtopic_id: 8, name: 'Matrix Multiplication as Composition', chapter_id: 3, sort_order: 3, description: 'Applying one transformation after another.' },
  { subtopic_id: 9, name: 'Systems of Linear Equations', chapter_id: 4, sort_order: 1, description: 'Hyperplanes intersecting: geometry of row picture vs column picture.' },
  { subtopic_id: 10, name: 'Gaussian Elimination & Echelon Form', chapter_id: 4, sort_order: 2, description: 'Row operations, pivots, and finding solutions algorithmically.' },
  { subtopic_id: 11, name: 'Matrix Inverses', chapter_id: 4, sort_order: 3, description: 'Undoing transformations and conditions for invertibility.' },
  { subtopic_id: 12, name: 'Column Space & Range', chapter_id: 5, sort_order: 1, description: 'All possible outputs of a matrix transformation.' },
  { subtopic_id: 13, name: 'Null Space & Kernel', chapter_id: 5, sort_order: 2, description: 'All vectors squeezed to zero by a matrix.' },
  { subtopic_id: 14, name: 'Rank-Nullity Theorem', chapter_id: 5, sort_order: 3, description: 'The fundamental dimension trade-off of transformations.' },
  { subtopic_id: 15, name: 'Orthogonal Vectors & Subspaces', chapter_id: 6, sort_order: 1, description: 'Perpendicularity in higher dimensions and orthogonal complements.' },
  { subtopic_id: 16, name: 'Projections & Least Squares', chapter_id: 6, sort_order: 2, description: 'Finding the closest vector in a subspace and fitting data lines.' },
  { subtopic_id: 17, name: 'Gram-Schmidt Process & QR Decomposition', chapter_id: 6, sort_order: 3, description: 'Constructing orthonormal bases systematically.' },
  { subtopic_id: 18, name: 'Determinants: Geometric Meaning', chapter_id: 7, sort_order: 1, description: 'How area and volume scale under linear transformations, plus orientation.' },
  { subtopic_id: 19, name: 'Properties & Computation of Determinants', chapter_id: 7, sort_order: 2, description: 'Row swaps, linearity, and triangular matrices.' },
  { subtopic_id: 20, name: 'Eigenvectors & Eigenvalues: Visualizing Invariant Lines', chapter_id: 8, sort_order: 1, description: 'Vectors that only get scaled without changing directional line.' },
  { subtopic_id: 21, name: 'Characteristic Equation', chapter_id: 8, sort_order: 2, description: 'Finding roots of det(A - lambda*I) = 0.' },
  { subtopic_id: 22, name: 'Diagonalization & Powers of Matrices', chapter_id: 8, sort_order: 3, description: 'Transforming to the eigenbasis to compute matrix powers rapidly.' },
  { subtopic_id: 23, name: 'Spectral Theorem for Symmetric Matrices', chapter_id: 9, sort_order: 1, description: 'Why real symmetric matrices always have orthogonal eigenvectors.' },
  { subtopic_id: 24, name: 'Singular Value Decomposition (SVD)', chapter_id: 9, sort_order: 2, description: 'Factoring any matrix into rotation-stretch-rotation.' },
  { subtopic_id: 25, name: 'Principal Component Analysis (PCA) Foundations', chapter_id: 9, sort_order: 3, description: 'Finding directions of maximal variance in high dimensions.' },
  { subtopic_id: 26, name: 'Linear Algebra in Multivariable Calculus', chapter_id: 10, sort_order: 1, description: 'The Jacobian matrix as the best local linear approximation of nonlinear surfaces.' },
  { subtopic_id: 27, name: 'Linear Algebra in Statistics & Covariance', chapter_id: 10, sort_order: 2, description: 'Covariance matrices, multivariate normal distributions, and projections.' },
  { subtopic_id: 28, name: 'Famous Open Problems & Unsolved Conjectures', chapter_id: 10, sort_order: 3, description: 'Matrix multiplication complexity (Strassen, galactic algorithms) and spectral graph conjectures.' },
  { subtopic_id: 29, name: 'Full Courses and Lecture Series', chapter_id: 11, sort_order: 1, description: 'Complete courses to follow from start to finish. Pick one and use the rest as backup.' },
  { subtopic_id: 30, name: 'Free Textbooks', chapter_id: 11, sort_order: 2, description: 'Open or free books you can read alongside the topics below.' },
  { subtopic_id: 31, name: 'Matrix Analysis & Low-Rank Approximation', chapter_id: 12, sort_order: 1, description: 'Classic and modern results on approximating matrices by simpler ones.' },
  { subtopic_id: 32, name: 'Machine Learning & Recommender Systems', chapter_id: 12, sort_order: 2, description: 'Where matrices and eigenvectors show up in attention, graph networks and recommendations.' },
  { subtopic_id: 33, name: 'Graphs, Networks & PageRank', chapter_id: 12, sort_order: 3, description: 'Spectral graph theory and ranking with eigenvectors.' },
  { subtopic_id: 34, name: 'Convex Optimization & Dynamical Systems', chapter_id: 12, sort_order: 4, description: 'Least squares, convex problems and linear systems that evolve over time.' },
  { subtopic_id: 35, name: 'Quantum Computing Basics', chapter_id: 12, sort_order: 5, description: 'States as vectors, gates as unitary matrices, and the famous algorithms.' }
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
    title: 'Vector Bases and Coordinates (Immersive Linear Algebra, ch. 2)',
    url: 'https://immersivemath.com/ila/ch02_vectors/ch02.html',
    type: 'simulation',
    description: 'Interactive illustrations of bases and coordinates in 1D, 2D and 3D, then the general definition. Drag the basis vectors and watch the coordinates change.',
    source_name: 'Immersive Linear Algebra',
    minutes: 18,
    difficulty: 2,
    subtopic_ids: [5]
  },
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
    title: 'Linear Mappings and Transformation Matrices (Immersive Linear Algebra, ch. 9)',
    url: 'https://immersivemath.com/ila/ch09_linear_mappings/ch09.html',
    type: 'simulation',
    description: 'Interactive illustrations of linear mappings, transformation matrices, composite mappings and inverses.',
    source_name: 'Immersive Linear Algebra',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [7, 8]
  },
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
    resource_id: 24,
    title: 'The Four Fundamental Subspaces of Linear Algebra',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-10-the-four-fundamental-subspaces/',
    type: 'lecture',
    description: 'Prof. Strang unveils the most beautiful diagram in linear algebra connecting column space and row space.',
    source_name: 'MIT OCW (Prof. Gilbert Strang)',
    minutes: 48,
    difficulty: 3,
    subtopic_ids: [12, 13, 14]
  },
  {
    resource_id: 25,
    title: 'Rank (Immersive Linear Algebra, ch. 8)',
    url: 'https://immersivemath.com/ila/ch08_rank/ch08.html',
    type: 'simulation',
    description: 'Illustrated chapter on rank, the dimension of what a matrix can reach.',
    source_name: 'Immersive Linear Algebra',
    minutes: 15,
    difficulty: 2,
    subtopic_ids: [12, 14]
  },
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
    url: 'https://phet.colorado.edu/en/simulations/least-squares-regression',
    type: 'simulation',
    description: 'Move data points and see squared residual errors minimize in real-time as the projection vector aligns.',
    source_name: 'PhET Interactive Simulations',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [16]
  },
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
    title: 'Determinants (Immersive Linear Algebra, ch. 7)',
    url: 'https://immersivemath.com/ila/ch07_determinants/ch07.html',
    type: 'simulation',
    description: 'Interactive illustrations of determinants as signed area and volume.',
    source_name: 'Immersive Linear Algebra',
    minutes: 15,
    difficulty: 1,
    subtopic_ids: [18]
  },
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
    title: 'Markov Chains: Steady State as an Eigenvector',
    url: 'https://setosa.io/ev/markov-chains/',
    type: 'simulation',
    description: 'Interactive explorable explanation of Markov chains. The long-run distribution is an eigenvector of the transition matrix.',
    source_name: 'Setosa (Victor Powell)',
    minutes: 20,
    difficulty: 2,
    subtopic_ids: [22, 34]
  },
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
    title: 'The Spectral Theorem for Matrices',
    url: 'https://juanitorduz.github.io/the-spectral-theorem-for-matrices',
    type: 'article',
    description: 'Worked write-up of the spectral theorem for symmetric and Hermitian matrices, with code.',
    source_name: 'Juan Orduz',
    minutes: 16,
    difficulty: 3,
    subtopic_ids: [23]
  },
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
    resource_id: 51,
    title: 'A Tutorial on Principal Component Analysis',
    url: 'https://arxiv.org/abs/1404.1100',
    type: 'paper',
    description: 'Clear tutorial on PCA that builds the idea from covariance and finishes with the SVD view. Short and rigorous.',
    source_name: 'Jonathon Shlens (arXiv:1404.1100)',
    minutes: 25,
    difficulty: 4,
    subtopic_ids: [24, 25]
  },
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
    resource_id: 56,
    title: 'A Visual Exploration of Gaussian Processes',
    url: 'https://distill.pub/2019/visual-exploration-gaussian-processes/',
    type: 'article',
    description: 'Interactive article that builds up multivariate Gaussians and covariance matrices before using them for regression.',
    source_name: 'Distill',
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
  {
    resource_id: 58,
    title: 'New Breakthrough Brings Matrix Multiplication Closer to Ideal',
    url: 'https://www.quantamagazine.org/new-breakthrough-brings-matrix-multiplication-closer-to-ideal-20240307/',
    type: 'unsolved_problem',
    description: 'Quanta on the race to lower the exponent of matrix multiplication and why nobody knows if n^2 is reachable.',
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
  },
  {
    resource_id: 61,
    title: 'Essence of Linear Algebra (full series)',
    url: 'https://www.3blue1brown.com/topics/linear-algebra',
    type: 'video',
    description: 'Animated, visual series that builds geometric intuition for vectors, transformations, determinants and eigenvectors. No proofs, a lot of pictures.',
    source_name: '3Blue1Brown',
    minutes: 180,
    difficulty: 1,
    subtopic_ids: [29]
  },
  {
    resource_id: 62,
    title: 'MIT 18.06SC Linear Algebra',
    url: 'https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/',
    type: 'lecture',
    description: 'Gilbert Strang lectures with recitations, problem sets and exams. The standard first course, computation first with the four fundamental subspaces as the thread.',
    source_name: 'MIT OpenCourseWare',
    minutes: 2400,
    difficulty: 3,
    subtopic_ids: [29]
  },
  {
    resource_id: 63,
    title: 'MIT 18.065 Matrix Methods in Data Analysis, Signal Processing, and ML',
    url: 'https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/',
    type: 'lecture',
    description: 'Strang on SVD, low-rank structure, least squares, and the linear algebra behind machine learning and data analysis. Python and data applications.',
    source_name: 'MIT OpenCourseWare',
    minutes: 2400,
    difficulty: 4,
    subtopic_ids: [29]
  },
  {
    resource_id: 64,
    title: 'Stanford EE263 Introduction to Linear Dynamical Systems',
    url: 'https://ee263.stanford.edu/',
    type: 'lecture',
    description: 'Applied linear algebra for systems, least squares, and control. Matrices as models of things that change over time, with code.',
    source_name: 'Stanford (Boyd)',
    minutes: 2400,
    difficulty: 4,
    subtopic_ids: [29, 34]
  },
  {
    resource_id: 65,
    title: 'fast.ai Computational Linear Algebra',
    url: 'https://www.fast.ai/posts/2017-07-17-num-lin-alg.html',
    type: 'lecture',
    description: 'Code-first course on numerical linear algebra in Python and NumPy: SVD, QR, randomized methods, and how they run on real data. Hands-on notebooks.',
    source_name: 'fast.ai (Rachel Thomas)',
    minutes: 1800,
    difficulty: 3,
    subtopic_ids: [29]
  },
  {
    resource_id: 66,
    title: 'fast.ai Numerical Linear Algebra Notebooks',
    url: 'https://github.com/fastai/numerical-linear-algebra',
    type: 'problem_set',
    description: 'Executable Jupyter notebooks from the course. Run the Python code, change it, see what breaks.',
    source_name: 'fast.ai (GitHub)',
    minutes: 900,
    difficulty: 3,
    subtopic_ids: [29]
  },
  {
    resource_id: 67,
    title: 'LAFF: Linear Algebra, Foundations to Frontiers',
    url: 'https://www.ulaff.net/',
    type: 'lecture',
    description: 'Algorithmic approach to linear algebra with videos, notes and programming exercises. Covers how the computations are actually organized.',
    source_name: 'UT Austin (van de Geijn)',
    minutes: 2400,
    difficulty: 3,
    subtopic_ids: [29]
  },
  {
    resource_id: 68,
    title: 'Harvard Math 21b: Linear Algebra and Differential Equations',
    url: 'https://people.math.harvard.edu/~knill/teaching/math21b2019/',
    type: 'lecture',
    description: 'Lecture notes, handouts and problem sets that combine linear algebra with differential equations and dynamical systems.',
    source_name: 'Harvard (Oliver Knill)',
    minutes: 2400,
    difficulty: 3,
    subtopic_ids: [29]
  },
  {
    resource_id: 69,
    title: 'UC Berkeley Math 110: Linear Algebra (course overview)',
    url: 'https://math.berkeley.edu/courses/overview/upperdivcourses/math110',
    type: 'article',
    description: 'Syllabus and overview of the abstract, proof-based second course in linear algebra. Use it as a map of what comes after the first, computational course.',
    source_name: 'UC Berkeley',
    minutes: 10,
    difficulty: 4,
    subtopic_ids: [31]
  },
  {
    resource_id: 70,
    title: 'Linear Algebra Done Right',
    url: 'https://linear.axler.net/',
    type: 'book',
    description: 'Proof-based treatment built around linear maps and operators, with determinants delayed. Free to download. Rigorous and abstract.',
    source_name: 'Sheldon Axler',
    minutes: 2400,
    difficulty: 4,
    subtopic_ids: [30]
  },
  {
    resource_id: 71,
    title: 'Linear Algebra (Hefferon)',
    url: 'https://hefferon.net/linearalgebra/',
    type: 'book',
    description: 'Free introductory text with proofs, many worked examples and exercises with answers. Gentle on rigor.',
    source_name: 'Jim Hefferon',
    minutes: 2400,
    difficulty: 3,
    subtopic_ids: [30]
  },
  {
    resource_id: 72,
    title: 'Mathematics for Machine Learning',
    url: 'https://mml-book.github.io/',
    type: 'book',
    description: 'Free book that goes from linear algebra and analytic geometry to PCA and SVD for machine learning. Applied, with probability and optimization chapters.',
    source_name: 'Deisenroth, Faisal, Ong',
    minutes: 1800,
    difficulty: 3,
    subtopic_ids: [30]
  },
  {
    resource_id: 73,
    title: 'Introduction to Applied Linear Algebra: Vectors, Matrices, and Least Squares',
    url: 'https://web.stanford.edu/~boyd/vmls/',
    type: 'book',
    description: 'Free book with a code-and-applications flavour: least squares, clustering, classification, with Julia and Python companions.',
    source_name: 'Boyd and Vandenberghe',
    minutes: 2400,
    difficulty: 2,
    subtopic_ids: [30]
  },
  {
    resource_id: 74,
    title: 'Interactive Linear Algebra',
    url: 'https://textbooks.math.gatech.edu/ila/',
    type: 'book',
    description: 'Free web textbook with interactive demos on almost every page. Visual and geometric, with the algebra built up from pictures.',
    source_name: 'Margalit and Rabinoff (Georgia Tech)',
    minutes: 2400,
    difficulty: 2,
    subtopic_ids: [30]
  },
  {
    resource_id: 75,
    title: 'A First Course in Linear Algebra',
    url: 'https://linear.ups.edu/',
    type: 'book',
    description: 'Free theorem-and-proof textbook with a large exercise bank. Formal and systematic.',
    source_name: 'Robert Beezer',
    minutes: 2400,
    difficulty: 3,
    subtopic_ids: [30]
  },
  {
    resource_id: 76,
    title: 'Gilbert Strang\'s Linear Algebra Resources',
    url: 'https://math.mit.edu/linearalgebra/',
    type: 'article',
    description: 'Strang\'s page with links to his books, lectures and course material. A good directory to start from.',
    source_name: 'MIT Mathematics (Strang)',
    minutes: 30,
    difficulty: 2,
    subtopic_ids: [30]
  },
  {
    resource_id: 77,
    title: 'MIT 18.06 Lecture 3: Multiplication and Inverse Matrices',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-3-multiplication-and-inverse-matrices/',
    type: 'lecture',
    description: 'Strang on four ways to multiply matrices, then inverses and Gauss-Jordan.',
    source_name: 'MIT OpenCourseWare',
    minutes: 47,
    difficulty: 3,
    subtopic_ids: [11]
  },
  {
    resource_id: 78,
    title: 'Matrix Calculus for Machine Learning and Beyond (MIT 18.S096)',
    url: 'https://ocw.mit.edu/courses/18-s096-matrix-calculus-for-machine-learning-and-beyond-january-iap-2023/',
    type: 'lecture',
    description: 'Derivatives of matrix functions and factorizations, with applications to machine learning and optimization.',
    source_name: 'MIT OpenCourseWare (Edelman, Johnson)',
    minutes: 600,
    difficulty: 4,
    subtopic_ids: [26]
  },
  {
    resource_id: 79,
    title: 'Gaussian Elimination (Immersive Linear Algebra, ch. 5)',
    url: 'https://immersivemath.com/ila/ch05_gausselim/ch05.html',
    type: 'simulation',
    description: 'Interactive illustrations of linear systems and row reduction, from the geometry of the equations to the elimination steps.',
    source_name: 'Immersive Linear Algebra',
    minutes: 25,
    difficulty: 2,
    subtopic_ids: [9, 10]
  },
  {
    resource_id: 80,
    title: 'Vectors (Math Is Fun)',
    url: 'https://www.mathsisfun.com/algebra/vectors.html',
    type: 'simulation',
    description: 'Plain-language introduction with small interactive widgets you can drag to see vectors add and scale.',
    source_name: 'Math Is Fun',
    minutes: 10,
    difficulty: 1,
    subtopic_ids: [1]
  },
  {
    resource_id: 81,
    title: 'Dot Product (Math Is Fun)',
    url: 'https://www.mathsisfun.com/algebra/vectors-dot-product.html',
    type: 'article',
    description: 'Short illustrated explanation of the dot product, with the algebra and the angle formula side by side.',
    source_name: 'Math Is Fun',
    minutes: 8,
    difficulty: 1,
    subtopic_ids: [2]
  },
  {
    resource_id: 82,
    title: 'The Approximation of One Matrix by Another of Lower Rank (Eckart and Young, 1936)',
    url: 'https://doi.org/10.1007/BF02288367',
    type: 'paper',
    description: 'The theorem that the truncated SVD is the best low-rank approximation. Short and rigorous.',
    source_name: 'Psychometrika',
    minutes: 30,
    difficulty: 4,
    subtopic_ids: [24, 31]
  },
  {
    resource_id: 83,
    title: 'Calculating the Singular Values and Pseudo-Inverse of a Matrix (Golub and Kahan, 1965)',
    url: 'https://doi.org/10.1137/0702016',
    type: 'paper',
    description: 'The classic algorithm for computing the SVD numerically. Proof and algorithm heavy.',
    source_name: 'SIAM Journal on Numerical Analysis',
    minutes: 40,
    difficulty: 5,
    subtopic_ids: [24, 31]
  },
  {
    resource_id: 84,
    title: 'Finding Structure with Randomness (Halko, Martinsson, Tropp)',
    url: 'https://arxiv.org/abs/0909.4061',
    type: 'paper',
    description: 'Randomized algorithms for low-rank matrix approximations. Theory with algorithms you can implement.',
    source_name: 'arXiv:0909.4061',
    minutes: 90,
    difficulty: 5,
    subtopic_ids: [31]
  },
  {
    resource_id: 85,
    title: 'Exact Matrix Completion via Convex Optimization (Candes and Recht)',
    url: 'https://doi.org/10.1007/s10208-009-9045-5',
    type: 'paper',
    description: 'When can you recover a low-rank matrix from a few of its entries? The theory behind recommender-style problems.',
    source_name: 'Foundations of Computational Mathematics',
    minutes: 90,
    difficulty: 5,
    subtopic_ids: [31]
  },
  {
    resource_id: 86,
    title: 'Analysis of a Complex of Statistical Variables into Principal Components (Hotelling, 1933)',
    url: 'https://doi.org/10.1037/h0071325',
    type: 'paper',
    description: 'The original principal components paper. Historical and mathematical.',
    source_name: 'Journal of Educational Psychology',
    minutes: 60,
    difficulty: 4,
    subtopic_ids: [25]
  },
  {
    resource_id: 87,
    title: 'Attention Is All You Need (Vaswani et al.)',
    url: 'https://research.google/pubs/attention-is-all-you-need/',
    type: 'paper',
    description: 'The transformer paper. Attention is a handful of matrix multiplications and a softmax.',
    source_name: 'Google Research',
    minutes: 40,
    difficulty: 3,
    subtopic_ids: [32]
  },
  {
    resource_id: 88,
    title: 'Semi-Supervised Classification with Graph Convolutional Networks (Kipf and Welling)',
    url: 'https://arxiv.org/abs/1609.02907',
    type: 'paper',
    description: 'Graph neural networks built from the normalized adjacency matrix. Spectral graph theory meets machine learning.',
    source_name: 'arXiv:1609.02907',
    minutes: 45,
    difficulty: 4,
    subtopic_ids: [32, 33]
  },
  {
    resource_id: 89,
    title: 'The PageRank Citation Ranking: Bringing Order to the Web (Page et al.)',
    url: 'http://ilpubs.stanford.edu:8090/422/',
    type: 'paper',
    description: 'The original PageRank report. Ranking pages is finding a dominant eigenvector.',
    source_name: 'Stanford InfoLab',
    minutes: 40,
    difficulty: 3,
    subtopic_ids: [33]
  },
  {
    resource_id: 90,
    title: 'Matrix Factorization Techniques for Recommender Systems (Koren, Bell, Volinsky)',
    url: 'https://doi.org/10.1109/MC.2009.263',
    type: 'paper',
    description: 'Short applied paper on factorizing a ratings matrix, the approach behind the Netflix Prize.',
    source_name: 'IEEE Computer',
    minutes: 25,
    difficulty: 3,
    subtopic_ids: [32]
  },
  {
    resource_id: 91,
    title: 'Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer (Shor)',
    url: 'https://arxiv.org/abs/quant-ph/9508027',
    type: 'paper',
    description: 'Shor\'s algorithm. Needs unitary operators and the Fourier transform.',
    source_name: 'arXiv:quant-ph/9508027',
    minutes: 60,
    difficulty: 5,
    subtopic_ids: [35]
  },
  {
    resource_id: 92,
    title: 'Quantum Algorithm for Linear Systems of Equations (Harrow, Hassidim, Lloyd)',
    url: 'https://arxiv.org/abs/0811.3171',
    type: 'paper',
    description: 'A quantum algorithm for solving Ax = b, with the caveats about what it actually returns.',
    source_name: 'arXiv:0811.3171',
    minutes: 60,
    difficulty: 5,
    subtopic_ids: [35]
  },
  {
    resource_id: 93,
    title: 'A Fast Quantum Mechanical Algorithm for Database Search (Grover)',
    url: 'https://arxiv.org/abs/quant-ph/9605043',
    type: 'paper',
    description: 'Grover\'s search algorithm. A rotation in a two-dimensional subspace, repeated.',
    source_name: 'arXiv:quant-ph/9605043',
    minutes: 30,
    difficulty: 4,
    subtopic_ids: [35]
  },
  {
    resource_id: 94,
    title: 'Convex Optimization',
    url: 'https://web.stanford.edu/~boyd/cvxbook/',
    type: 'book',
    description: 'Free book on convex sets, functions and problems. Heavy on matrices, least squares and duality.',
    source_name: 'Boyd and Vandenberghe',
    minutes: 2400,
    difficulty: 4,
    subtopic_ids: [34]
  },
  {
    resource_id: 95,
    title: 'Spectral Graph Theory',
    url: 'https://www.math.ucsd.edu/~fan/research/revised.html',
    type: 'book',
    description: 'Graph Laplacians, eigenvalues and what they say about connectivity. Free book chapters from the author.',
    source_name: 'Fan Chung',
    minutes: 1200,
    difficulty: 4,
    subtopic_ids: [33]
  },
  {
    resource_id: 96,
    title: 'Quantum Computation and Quantum Information',
    url: 'https://doi.org/10.1017/CBO9780511976667',
    type: 'book',
    description: 'The standard textbook. The first chapters are linear algebra in Dirac notation. Not free to read.',
    source_name: 'Nielsen and Chuang',
    minutes: 2400,
    difficulty: 4,
    subtopic_ids: [35]
  },
  {
    resource_id: 97,
    title: 'Matrix Analysis',
    url: 'https://doi.org/10.1017/CBO9780511810817',
    type: 'book',
    description: 'Graduate reference on eigenvalues, norms, Jordan form and positive matrices. Not free to read.',
    source_name: 'Horn and Johnson',
    minutes: 2400,
    difficulty: 5,
    subtopic_ids: [31]
  }
];

// Links that used to be in the catalog but were wrong, generic or invented. The sync deletes them
// from a live database. Old URLs that were repaired in place are listed in RENAMED_URLS instead.
const RETIRED_URLS = [
  'https://betterexplained.com/articles/vector-calculus-understanding-the-gradient/',
  'https://www.desmos.com/geometry',
  'https://www.quantamagazine.org/the-matrix-multiplication-mystery/',
  'https://www.geogebra.org/m/systems-linear',
  'https://distill.pub/',
  'https://betterexplained.com/',
  'https://www.desmos.com/calculator',
  'https://www.quantamagazine.org/',
  'https://www.geogebra.org/m/gram-schmidt',
  'https://setosa.io/ev/',
  'https://setosa.io/ev/singular-value-decomposition/',
  'https://www.desmos.com/3d'
];

// old url -> new url, so the sync updates the row (and keeps roadmaps that use it) instead of adding a copy.
const RENAMED_URLS = {
  'http://immersivemath.com/ila/ch06_basis/ch06.html': 'https://immersivemath.com/ila/ch02_vectors/ch02.html',
  'http://immersivemath.com/ila/ch07_transformations/ch07.html': 'https://immersivemath.com/ila/ch09_linear_mappings/ch09.html',
  'http://immersivemath.com/ila/ch08_subspaces/ch08.html': 'https://immersivemath.com/ila/ch08_rank/ch08.html',
  'https://phet.colorado.edu/en/simulations/least-squares-regress': 'https://phet.colorado.edu/en/simulations/least-squares-regression',
  'http://immersivemath.com/ila/ch05_determinants/ch05.html': 'https://immersivemath.com/ila/ch07_determinants/ch07.html',
  'https://seeing-theory.brown.edu/': 'https://setosa.io/ev/markov-chains/',
  'https://www.math3ma.com/blog/the-spectral-theorem-for-matrices': 'https://juanitorduz.github.io/the-spectral-theorem-for-matrices',
  'https://www.quantamagazine.org/new-matrix-multiplication-speed-record-20231122/': 'https://www.quantamagazine.org/new-breakthrough-brings-matrix-multiplication-closer-to-ideal-20240307/'
};

module.exports = {
  SUBJECT,
  CHAPTERS,
  SUBTOPICS,
  QUIZ_QUESTIONS,
  RESOURCES,
  RETIRED_URLS,
  RENAMED_URLS
};

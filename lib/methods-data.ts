export interface MethodData {
  id: string;
  title: string;
  theme: string;
  theory: string;
}

export const methods: MethodData[] = [
  {
    id: '1',
    title: 'Método de Taylor',
    theme: 'Taylor',
    theory: 'La serie de Taylor proporciona una buena manera de aproximar el valor de una función en un punto en términos del valor de la función y sus derivadas en otro punto. Se basa en el Teorema de Taylor, que establece que cualquier función suave puede ser aproximada por un polinomio.',
  },
  {
    id: '2',
    title: 'Método de la Regla Falsa',
    theme: 'Regla Falsa',
    theory: 'El método de la regla falsa es un método de búsqueda de raíces que combina características del método de bisección y el método de la secante. Requiere que la función sea continua y que los dos puntos iniciales tengan valores de función con signos opuestos.',
  },
  {
    id: '3',
    title: 'Fórmulas de Newton-Cotes',
    theme: 'Newton-Cotes',
    theory: 'Las fórmulas de Newton-Cotes son un grupo de métodos de integración numérica que se basan en la evaluación de la función en puntos igualmente espaciados. Los ejemplos más comunes son la regla del trapecio y la regla de Simpson.',
  },
  {
    id: '4',
    title: 'Método de Euler',
    theme: 'Método de Euler',
    theory: 'El método de Euler es un procedimiento numérico de primer orden para resolver ecuaciones diferenciales ordinarias (EDOs) con un valor inicial dado. Es el método explícito más básico para la integración numérica de EDOs.',
  },
];

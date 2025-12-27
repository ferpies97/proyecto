import { methods } from '@/lib/methods-data';
import { notFound } from 'next/navigation';
import InteractiveMethod from '@/components/methods/InteractiveMethod';
import TaylorMethod from '@/components/methods/TaylorMethod';
import FalseRuleMethod from '@/components/methods/FalseRuleMethod';
import NewtonCotesMethod from '@/components/methods/NewtonCotesMethod';
import EulerMethod from '@/components/methods/EulerMethod';

interface UnitPageProps {
  params: {
    slug: string;
  };
}

const methodComponents: { [key: string]: React.ComponentType } = {
  '1': TaylorMethod,
  '2': FalseRuleMethod,
  '3': NewtonCotesMethod,
  '4': EulerMethod,
};

export default function UnitPage({ params }: UnitPageProps) {
  const { slug } = params;
  const methodData = methods.find((m) => m.id === slug);
  const MethodComponent = methodComponents[slug];

  if (!methodData || !MethodComponent) {
    notFound();
  }

  return (
    <InteractiveMethod title={methodData.title} theory={methodData.theory}>
      <MethodComponent />
    </InteractiveMethod>
  );
}

export function generateStaticParams() {
  return methods.map((method) => ({
    slug: method.id,
  }));
}

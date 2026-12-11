import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { addValues } from './domain/add-values';
import './styles.css';

export default function MyNewApp() {
  const [left, setLeft] = useState('12');
  const [right, setRight] = useState('8');
  const [result, setResult] = useState<number | null>(null);

  function calculate() {
    setResult(addValues(Number(left), Number(right)));
  }

  return <section className="starter-app">
    <Card>
      <h2>My New App</h2>
      <p>Replace this example with a focused application. Keep business rules in the domain module.</p>
      <div className="starter-app-fields">
        <label htmlFor="starter-left">First value</label>
        <Input id="starter-left" type="number" value={left} onChange={event => setLeft(event.currentTarget.value)} />
        <label htmlFor="starter-right">Second value</label>
        <Input id="starter-right" type="number" value={right} onChange={event => setRight(event.currentTarget.value)} />
      </div>
      <Button onClick={calculate}>Calculate</Button>
      <output className="starter-app-result" aria-live="polite">{result === null ? 'Enter values and calculate.' : `Result: ${result}`}</output>
    </Card>
  </section>;
}

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import './styles.css';

export default function MyNewApp() {
  return <section className="starter-app">
    <Card>
      <h2>My New App</h2>
      <p>Replace this starter content with a focused application.</p>
      <Button>Primary action</Button>
    </Card>
  </section>;
}

import { useDialog } from '../../hooks/useUi';
import { ringRadius } from '../../engine/scenes';
import type { CategoryId } from '../../models/types';
import { Icon } from '../ui/Icons';

const decimal = (n: number) => n.toFixed(1).replace('.', ',');

export function SizeGuide({ category, close }: { category: CategoryId; close: () => void }) {
  const ref = useDialog<HTMLDivElement>(true, close);
  return (
    <div className="modal-layer" onClick={close}>
      <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label="Guia de tamanhos" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__head">
          <h2>Guia de tamanhos</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal__body">
          {category === 'aneis' && (
            <>
              <p>Meça o diâmetro interno de um anel que já sirva no dedo desejado. O aro brasileiro é a circunferência interna, em milímetros, menos 40.</p>
              <table>
                <thead>
                  <tr><th>Aro</th><th>Diâmetro interno</th><th>Circunferência</th></tr>
                </thead>
                <tbody>
                  {[12, 13, 14, 15, 16, 17, 18, 19, 20, 22].map((n) => (
                    <tr key={n}><td>{n}</td><td>{decimal(ringRadius(n) * 20)} mm</td><td>{n + 40} mm</td></tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {category === 'pulseiras' && (
            <>
              <p>Envolva o pulso com uma fita métrica, logo abaixo do osso, sem apertar. Some de 1 a 2 cm para o caimento.</p>
              <table>
                <thead><tr><th>Pulso</th><th>Flexível</th><th>Rígida</th></tr></thead>
                <tbody>
                  <tr><td>14 a 15 cm</td><td>16 cm</td><td>17,5 cm</td></tr>
                  <tr><td>15 a 16 cm</td><td>17 cm</td><td>17,5 cm</td></tr>
                  <tr><td>16 a 17 cm</td><td>18 cm</td><td>19 cm</td></tr>
                  <tr><td>17 a 18 cm</td><td>19 cm</td><td>20,5 cm</td></tr>
                </tbody>
              </table>
            </>
          )}
          {(category === 'colares' || category === 'pingentes') && (
            <table>
              <thead><tr><th>Comprimento</th><th>Caimento aproximado</th></tr></thead>
              <tbody>
                <tr><td>40 cm</td><td>Rente à base do pescoço</td></tr>
                <tr><td>45 cm</td><td>Sobre a clavícula</td></tr>
                <tr><td>52 cm</td><td>Abaixo da clavícula</td></tr>
              </tbody>
            </table>
          )}
          {category === 'brincos' && <p>Os brincos têm tamanho único. As medidas de cada modelo estão na ficha da peça.</p>}
        </div>
      </div>
    </div>
  );
}

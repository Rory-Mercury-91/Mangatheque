import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import {
  ANIME_SECTION_LABELS,
  ANIME_SECTION_ORDER,
  isCustomSectionOrder,
  WORK_SECTION_LABELS,
  WORK_SECTION_ORDER,
} from "@/features/detailLayout/detailSectionOrder";
import { useDetailSectionOrder } from "@/hooks/useDetailSectionOrder";
import "@/components/common/ghostActionBtn.css";
import "./DetailLayoutSettings.css";

/**
 * @description Réglage Contrôle : ordre des blocs des fiches lecture et animé.
 */
export function DetailLayoutSettings() {
  const {
    workOrder,
    animeOrder,
    saving,
    error,
    moveWorkSection,
    moveAnimeSection,
    resetWorkOrder,
    resetAnimeOrder,
  } = useDetailSectionOrder();

  return (
    <section className="control-panel-card detail-layout-settings">
      <h2>Vues des fiches</h2>
      <p>
        Placez les blocs sous la couverture, du premier en haut au dernier en
        bas. La couverture et le titre restent en haut. Le choix est enregistré
        sur votre compte. Un bloc absent d&apos;une fiche (pas de coûts, pas de
        chapitres, pas de galerie) est simplement ignoré.
      </p>
      {error ? (
        <p className="control-panel-warn" role="alert">
          {error}
        </p>
      ) : null}
      <div className="detail-layout-settings-grids">
        <SectionOrderEditor
          title="Fiche lecture"
          order={workOrder}
          labels={WORK_SECTION_LABELS}
          custom={isCustomSectionOrder(workOrder, WORK_SECTION_ORDER)}
          disabled={saving}
          onMove={moveWorkSection}
          onReset={resetWorkOrder}
        />
        <SectionOrderEditor
          title="Fiche animé"
          order={animeOrder}
          labels={ANIME_SECTION_LABELS}
          custom={isCustomSectionOrder(animeOrder, ANIME_SECTION_ORDER)}
          disabled={saving}
          onMove={moveAnimeSection}
          onReset={resetAnimeOrder}
        />
      </div>
    </section>
  );
}

interface SectionOrderEditorProps<T extends string> {
  title: string;
  order: readonly T[];
  labels: Record<T, string>;
  custom: boolean;
  disabled: boolean;
  onMove: (key: T, direction: -1 | 1) => void;
  onReset: () => void;
}

/**
 * @description Liste ordonnée avec montée, descente et retour au défaut.
 */
function SectionOrderEditor<T extends string>({
  title,
  order,
  labels,
  custom,
  disabled,
  onMove,
  onReset,
}: SectionOrderEditorProps<T>) {
  return (
    <div className="detail-layout-editor">
      <div className="detail-layout-editor-head">
        <h3>{title}</h3>
        <button
          type="button"
          className="ghost-action-btn"
          disabled={disabled || !custom}
          title="Revenir à l'ordre d'origine"
          aria-label={`Réinitialiser ${title}`}
          onClick={onReset}
        >
          <RotateCcw size={16} aria-hidden />
          <span className="ghost-action-label">Défaut</span>
        </button>
      </div>
      <ol className="detail-layout-order-list">
        {order.map((key, index) => (
          <li key={key} className="detail-layout-order-row">
            <span className="detail-layout-order-label">{labels[key]}</span>
            <span className="detail-layout-order-actions">
              <button
                type="button"
                className="ghost-action-btn"
                disabled={disabled || index === 0}
                title="Monter"
                aria-label={`Monter ${labels[key]}`}
                onClick={() => onMove(key, -1)}
              >
                <ArrowUp size={16} aria-hidden />
              </button>
              <button
                type="button"
                className="ghost-action-btn"
                disabled={disabled || index === order.length - 1}
                title="Descendre"
                aria-label={`Descendre ${labels[key]}`}
                onClick={() => onMove(key, 1)}
              >
                <ArrowDown size={16} aria-hidden />
              </button>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

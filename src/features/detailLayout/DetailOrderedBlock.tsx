import type { ReactNode } from "react";
import "./DetailSectionStack.css";

export interface DetailOrderedBlockProps {
  sectionKey: string;
  order: readonly string[];
  children: ReactNode;
}

/**
 * @description Place un bloc de fiche selon l'ordre choisi sur le profil.
 * @param sectionKey - Clé stable du bloc (synopsis, costs, …).
 * @param order - Ordre enregistré pour cette fiche.
 * @param children - Contenu du bloc, y compris son ancre.
 */
export function DetailOrderedBlock({
  sectionKey,
  order,
  children,
}: DetailOrderedBlockProps) {
  const index = order.indexOf(sectionKey);
  return (
    <div
      className="detail-ordered-block"
      style={{ order: index < 0 ? order.length : index }}
    >
      {children}
    </div>
  );
}

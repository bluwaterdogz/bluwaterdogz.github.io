import { useRandomPolyhedronIcons } from "../../../hooks/useRandomPolyhedronIcons";
import styles from "./styles.module.scss";

interface PolyhedronCardListProps {
  items: { id: string; title: string; description: string }[];
}

export const PolyhedronCardList = ({ items }: PolyhedronCardListProps) => {
  const icons = useRandomPolyhedronIcons(items.length);
  return (
    <div className={styles.list}>
      {items.map((item, index) => (
        <article className={styles.card} key={item.id}>
          <img src={icons[index]} alt="" />
          <div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
};

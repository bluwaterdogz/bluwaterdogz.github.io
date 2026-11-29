import { Card, CardList } from "@components/common/card";
import { useRandomPolyhedronIcons } from "@hooks/useRandomPolyhedronIcons";
import styles from "./styles.module.scss";

interface PolyhedronCardListProps {
  compact?: boolean;
  items: { id: string; title: string; description: string }[];
}

export const PolyhedronCardList = ({ items, compact = false }: PolyhedronCardListProps) => {
  const icons = useRandomPolyhedronIcons(items.length);
  return (
    <CardList items={items} getKey={item => item.id} spacing={compact ? "compact" : "default"}
      renderItem={(item, index) => (
        <Card className={styles.card} artwork={<img src={icons[index]} alt="" />}>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </Card>
      )} />
  );
};

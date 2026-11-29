import { useTranslation } from "react-i18next";
import { PolyhedronCardList } from "../../components/common/polyhedron-card-list";

const interests = ["climbing", "chess", "dirtbike", "muayThai"];

export const InterestList = () => {
  const { t } = useTranslation();
  return <PolyhedronCardList items={interests.map(key => ({
    id: key,
    title: t(`about.interests.${key}.title`),
    description: t(`about.interests.${key}.description`),
  }))} />;
};

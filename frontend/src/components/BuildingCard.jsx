import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './BuildingCard.module.scss';

export default function BuildingCard({ building }) {
  const { formatMoney } = useAuth();

  return (
    <div className={`asymmetric-card ${styles.buildingCard}`}>
      <Link to={`/catalog/${building.id}`}>
        <img src={building.image_url} alt={building.title} className={styles.buildingCardImg} />
      </Link>

      <div className={styles.buildingCardBody}>
        <Link to={`/catalog/${building.id}`}>
          <h3 className={styles.buildingCardTitle}>{building.title}</h3>
        </Link>

        <div className={styles.buildingCardMeta}>
          <span>
            <img src="/images/icon-dims.svg" alt="Габариты" />
            {building.dimensions}
          </span>
          <span>
            <img src="/images/icon-area.svg" alt="Площадь" />
            {Number(building.area_sqm)} м²
          </span>
        </div>

        <div className={styles.buildingCardFooter}>
          <Link to={`/catalog/${building.id}`} className={`btn-primary ${styles.buildingCardBtn}`}>
            Ознакомиться
          </Link>
          <div className={styles.buildingCardPrice}>{formatMoney(building.price)}</div>
        </div>
      </div>
    </div>
  );
}

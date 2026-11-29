import { useState } from "react";

/** Choose distinct icons once per mount, keeping them stable during interaction. */
export const useRandomPolyhedronIcons = (count: number) => {
  const [icons] = useState(() => {
    const pool = Array.from({ length: 30 }, (_, index) => index + 1);
    for (let index = pool.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [pool[index], pool[other]] = [pool[other], pool[index]];
    }
    return pool.slice(0, count).map(
      (id) => `/images/common/polyhedron-icons/polyhedron-${String(id).padStart(2, "0")}.png`,
    );
  });
  return icons;
};

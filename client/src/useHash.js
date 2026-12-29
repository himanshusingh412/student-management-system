import { useEffect, useState } from 'react';

const read = () => window.location.hash.slice(2);

// Returns the part after "#/", for example "students" or "students/123"
export function useHash() {
  const [path, setPath] = useState(read);
  useEffect(() => {
    const update = () => setPath(read());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return path;
}

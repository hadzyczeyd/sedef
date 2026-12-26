import { Tutorial } from '@/components/Tutorial';
import { goBack } from '@/lib/nav';

/** Vodič kroz aplikaciju, ponovo (iz „Kako ovo radi“). */
export default function Guide() {
  return <Tutorial onDone={goBack} />;
}

import { Home, homeMetadata } from './Home'
export const metadata = homeMetadata('ru')
export default function Page() {
  return <Home locale="ru" />
}

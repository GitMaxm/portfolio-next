import { Home, homeMetadata } from '../(main)/Home'
export const metadata = homeMetadata('en')
export default function Page() {
  return <Home locale="en" />
}

import { Contacts, contactsMetadata } from './Contacts'
export const metadata = contactsMetadata('ru')
export default function Page() {
  return <Contacts locale="ru" />
}

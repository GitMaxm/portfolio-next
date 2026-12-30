import { Contacts, contactsMetadata } from '../../(main)/contacts/Contacts'
export const metadata = contactsMetadata('en')
export default function Page() {
  return <Contacts locale="en" />
}

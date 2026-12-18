import InvitationClient from "./invitation-client";
import { dateStrings } from "./dates";

export default function Page() {
  return <InvitationClient dateStrings={dateStrings} />;
}

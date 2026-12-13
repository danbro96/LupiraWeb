import type { MyInfo } from "@/src/api/models";
import { telHref } from "@/src/profile";
import EmailIcon from "./icons/EmailIcon";
import GitHubIcon from "./icons/GitHubIcon";
import PhoneIcon from "./icons/PhoneIcon";
import LinkedInIcon from "./icons/LinkedInIcon";
import Link from "./Link";

export default function ContactCard({ me }: { me: MyInfo }): React.ReactElement {
  return (
    <div className="space-y-1 text-sm">
      {me.email && (
        <div className="flex items-center">
          <EmailIcon className="w-4 h-4 mr-2 shrink-0 text-fg-subtle" />
          <Link href={`mailto:${me.email}`}>{me.email}</Link>
        </div>
      )}
      {me.phone && (
        <div className="flex items-center">
          <PhoneIcon className="w-4 h-4 mr-2 shrink-0 text-fg-subtle" />
          <Link href={telHref(me.phone)}>{me.phone}</Link>
        </div>
      )}
      {me.githubUrl && (
        <div className="flex items-center">
          <GitHubIcon className="w-4 h-4 mr-2 shrink-0 text-fg-subtle" />
          <Link href={me.githubUrl}>{new URL(me.githubUrl).pathname.replaceAll("/", "")}</Link>
        </div>
      )}
      {me.linkedInUrl && (
        <div className="flex items-center">
          <LinkedInIcon className="w-4 h-4 mr-2 shrink-0 text-fg-subtle" />
          <Link href={me.linkedInUrl}>{me.fullName}</Link>
        </div>
      )}
    </div>
  );
}

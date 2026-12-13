import type { MyInfo } from "@/src/api/models";
import EmailIcon from "./icons/EmailIcon";
import GitHubIcon from "./icons/GitHubIcon";
import LinkedInIcon from "./icons/LinkedInIcon";
import Link from "./Link";

export default function ContactCard({ me }: { me: MyInfo }): React.ReactElement {
  return (
    <div className="space-y-1 text-sm">
      {me.email && (
        <div className="flex items-center">
          <EmailIcon className="w-4 h-4 mr-2 text-slate-400" />
          <Link href={`mailto:${me.email}`}>{me.email}</Link>
        </div>
      )}
      {me.githubUrl && (
        <div className="flex items-center">
          <GitHubIcon className="w-4 h-4 mr-2 text-slate-400" />
          <Link href={me.githubUrl}>{new URL(me.githubUrl).pathname.replaceAll("/", "")}</Link>
        </div>
      )}
      {me.linkedInUrl && (
        <div className="flex items-center">
          <LinkedInIcon className="w-4 h-4 mr-2 text-slate-400" />
          <Link href={me.linkedInUrl}>{me.fullName}</Link>
        </div>
      )}
    </div>
  );
}

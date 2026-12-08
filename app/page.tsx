import { landingMarkup } from "./landing-markup";
import { SiteInteractions } from "./site-interactions";

export default function HomePage() {
  return <><div dangerouslySetInnerHTML={{ __html: landingMarkup }} /><SiteInteractions /></>;
}

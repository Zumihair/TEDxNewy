import PageHero from "@/components/PageHero";
import { ORG } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy policy: how we handle your details · TEDxNewy",
  description:
    "How TEDxNewy collects, stores and uses the information you share with us through our website forms, event registrations and email list.",
};

const LAST_UPDATED = "22 December 2026";

const link = "text-[#b91404] underline-offset-4 hover:underline";

function Email() {
  return (
    <a href={`mailto:${ORG.email}`} className={link}>
      {ORG.email}
    </a>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-[22px] text-black">{title}</h2>
      {children}
    </div>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-3">{children}</p>;
}

function List({ children }: { children: React.ReactNode }) {
  return <ul className="mt-3 list-disc space-y-2 pl-6">{children}</ul>;
}

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        titleTop="Privacy Policy"
        intro={
          <>
            We&rsquo;re a volunteer-run, independently licensed TEDx event in
            Newcastle, Australia. We don&rsquo;t sell your data or run sponsor
            data deals. Here&rsquo;s exactly what we collect and why.
            <span className="mt-4 block text-[14px]">
              Last updated: {LAST_UPDATED}
            </span>
          </>
        }
      />

      <section className="mx-auto max-w-[680px] px-5 pb-24 pt-14 md:px-6 md:pb-32 md:pt-20">
        <div className="space-y-10 text-[16.5px] leading-[1.7] text-[#222] md:text-[17.5px]">
          <Part title="What we collect">
            <P>What we hold depends on what you do with us.</P>
            <List>
              <li>
                <strong>Subscribing</strong>: your email address and where on
                the site you signed up.
              </li>
              <li>
                <strong>Contacting us</strong>: your name, email, phone
                (optional) and message.
              </li>
              <li>
                <strong>Volunteering</strong>: your name, email, phone
                (optional), the role you&rsquo;re interested in and your
                answers to its questions, which can include a link to a profile
                or your work.
              </li>
              <li>
                <strong>Nominating a speaker</strong>: your name and email, how
                you know the nominee, and the nominee&rsquo;s name, what they
                do, where they&rsquo;re based, the idea and a link to their
                work. If you nominate someone else, please let them know.
              </li>
              <li>
                <strong>Partnering</strong>: your organisation, name, role,
                email, phone and message.
              </li>
              <li>
                <strong>Event registrations</strong>: your name, email, phone,
                whether you&rsquo;d like to speak or listen and why, and any
                guest&rsquo;s name, email and answers. Please check your guest
                is happy for you to share these.
              </li>
              <li>
                <strong>School and student programs</strong>: for student
                speaker entries, name, email, phone, school, postcode, suburb,
                talk title and video link. For schools registering interest,
                the school, a contact person&rsquo;s details, student numbers,
                year levels and comments.
              </li>
              <li>
                <strong>Tickets</strong>: tickets are sold through Humanitix,
                which handles your payment under its own privacy policy. We
                receive your name and contact details, your ticket details and
                your answers to any ticket questions.
              </li>
              <li>
                <strong>At our events</strong>: whether you&rsquo;ve checked in
                at the door, and photos and video.
              </li>
              <li>
                <strong>Feedback</strong>: your ratings, answers and any quote
                you give us. Feedback links are personal to you, so your
                answers are connected to your ticket or registration. If you
                leave a quote, we may share it with your first name.
              </li>
              <li>
                <strong>Event games</strong>: if you play one, such as Side
                Quest, your first and last name, your progress and any photos
                you submit.
              </li>
              <li>
                <strong>Speakers and our team</strong>: the names, photos, bios and
                talks we publish on this site and our channels.
              </li>
              <li>
                <strong>Booking a meeting with us</strong>: your name, email
                and anything you add to the booking, collected through Cal.com.
              </li>
            </List>
            <P>
              When you send a form we also record your IP address and browser
              type, which helps us keep spam and misuse out.
            </P>
            <P>
              You can browse the site without telling us who you are. If you
              choose not to give us the details a form requires, we may not be
              able to reply or register you.
            </P>
          </Part>

          <Part title="How we collect it">
            <P>
              Mostly straight from you: our forms, our emails, our events and
              Humanitix when you book. Sometimes someone else gives it to us,
              such as a person who nominates you as a speaker or adds you as
              their guest. If we&rsquo;d like to approach an organisation about
              partnering, we may find work contact details from public sources
              or a business contact database.
            </P>
          </Part>

          <Part title="Why we use it">
            <List>
              <li>To reply to you and handle your application, nomination, entry or enquiry.</li>
              <li>To run our events, including ticketing, door check-in, prize draws and follow-up feedback.</li>
              <li>
                To send you news. If you subscribe, or buy a ticket, your email
                address goes on our mailing list. We ask about this at the ticket checkout. Our email tools record
                whether emails are delivered and opened, and which links are
                clicked.
              </li>
              <li>To promote TEDxNewy using event photos, video and quotes.</li>
              <li>To measure our advertising, improve the site and keep it secure.</li>
            </List>
          </Part>

          <Part title="Unsubscribing">
            <P>
              Every newsletter has an unsubscribe link. You can use it at any
              time, or email <Email /> and we&rsquo;ll do it for you.
            </P>
          </Part>

          <Part title="Photos and video">
            <P>
              We film talks and take photos at our events. Talks are published
              on YouTube, and photos can appear on this site, on our social
              media and in material shared with partners and media. Photos you
              submit to an event game may appear on the public photo wall and
              be used in our event content.
            </P>
            <P>
              If you&rsquo;d rather not be photographed, tell our crew on the
              day or email us beforehand. If there&rsquo;s a photo of you that
              you&rsquo;d like taken down, email <Email />.
            </P>
          </Part>

          <Part title="Young people">
            <P>
              Some of our programs are for school students. If you&rsquo;re
              under 18, please check with a parent or guardian before sending us
              your details. A parent or guardian can ask us to see, correct or
              delete their child&rsquo;s information, or to take down a photo
              of them.
            </P>
          </Part>

          <Part title="Who we share it with">
            <P>
              Our volunteer team sees what they need to do their job. We also
              use these providers to run the site and our events:
            </P>
            <List>
              <li>Vercel (hosting, website statistics and photo storage)</li>
              <li>Supabase (our database)</li>
              <li>Resend and Mailchimp (email)</li>
              <li>Google (our email, calendar and YouTube)</li>
              <li>Humanitix (ticketing)</li>
              <li>Meta (advertising measurement)</li>
              <li>Mapbox (maps)</li>
              <li>Cal.com (meeting bookings)</li>
              <li>Apollo (business contacts for partnerships)</li>
              <li>Buffer and Slack (our social media and team communication)</li>
            </List>
            <P>
              We may also share information if the law requires it, or where
              it&rsquo;s needed to keep people safe.
            </P>
          </Part>

          <Part title="Where it's stored">
            <P>
              Our database is hosted by Supabase in Sydney, and you&rsquo;ll
              also find form details in our team&rsquo;s email, because we get a
              notification when you send one. Several of the providers above
              are based overseas, mainly in the United States, so your
              information may be stored or processed outside Australia.
            </P>
            <P>
              Access to the records in our system is limited to approved members
              of our team. No online service is perfectly secure, but we take
              reasonable steps to protect what you give us.
            </P>
          </Part>

          <Part title="How long we keep it">
            <P>
              We keep information for as long as we need it for the reason you
              gave it to us, or for our records. Most records aren&rsquo;t
              deleted on a fixed schedule, so if you&rsquo;d like yours removed,
              email <Email />. If you unsubscribe, we keep a note of that so we
              don&rsquo;t email you again by mistake.
            </P>
          </Part>

          <Part title="Access, correction and deletion">
            <P>
              You can ask us for a copy of what we hold about you, to correct
              it, to delete it, or to stop using it. Email <Email /> and
              we&rsquo;ll action it within 30 days. We may need to check it
              really is you first, and if we can&rsquo;t do what you ask,
              we&rsquo;ll tell you why. If you&rsquo;re in the EU or UK, the
              GDPR may give you further rights.
            </P>
          </Part>

          <Part title="Complaints">
            <P>
              We aim to handle personal information in line with the Australian
              Privacy Principles. If you think we&rsquo;ve got it wrong, email{" "}
              <Email /> with the details. We&rsquo;ll look into it and reply
              within 30 days. If you&rsquo;re not happy with our answer, you can
              contact the{" "}
              <a
                href="https://www.oaic.gov.au/privacy/privacy-complaints"
                target="_blank"
                rel="noreferrer"
                className={link}
              >
                Office of the Australian Information Commissioner
              </a>
              .
            </P>
          </Part>

          <Part title="Cookies and analytics">
            <P>
              We use the Meta Pixel on this site to measure how our ads on
              Facebook and Instagram perform and to reach people who might
              enjoy our events. When you visit, the pixel sets cookies in your
              browser and sends Meta information about your visit, such as the
              pages you view, and when you click through to get tickets or
              subscribe. Meta handles that information under its own privacy
              policy. You can turn off ad personalisation in your Facebook and
              Instagram ad settings, or block the pixel with your browser
              settings or a tracking blocker.
            </P>
            <P>
              We also use Vercel Web Analytics to count visits and see which
              pages and buttons are popular. It is anonymous and doesn&rsquo;t
              use cookies to follow you around the web. We don&rsquo;t use
              Google Analytics.
            </P>
            <P>
              The site also uses your browser&rsquo;s storage to remember things
              like a banner you&rsquo;ve closed, and sets cookies it needs to
              work, such as to keep your place in an event game for a few days
              or to keep our team signed in. Videos play through YouTube&rsquo;s
              privacy-enhanced player, and maps load from Mapbox, so those
              services receive technical details such as your IP address when
              you use them.
            </P>
          </Part>

          <Part title="Changes to this policy">
            <P>
              When what we do changes, we&rsquo;ll update this page and the date
              at the top.
            </P>
          </Part>

          <Part title="Who runs this">
            <P>
              TEDxNewy is operated by <strong>{ORG.legalName}</strong> (ACN{" "}
              {ORG.acn}). {ORG.licence} Privacy questions go to <Email />.
            </P>
          </Part>
        </div>
      </section>
    </>
  );
}

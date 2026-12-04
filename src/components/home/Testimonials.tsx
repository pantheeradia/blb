import { Star } from "lucide-react";

const testimonials = [
  {
    text: "Clean, earthy and incredibly fresh. You can taste the care in every small-batch roast.",
    author: "Priya K.",
  },
  {
    text: "The hazelnut premix has become my morning ritual. It is quick, comforting and café-worthy.",
    author: "Arjun M.",
  },
  {
    text: "Fresh beans, quick delivery and a lovely crema. My go-to for espresso at home.",
    author: "Sneha R.",
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative scroll-mt-24 border-b border-[#dcebef] bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <header className="mb-10 text-center sm:mb-14">
          <h2 id="testimonials-heading" className="font-serif text-4xl leading-tight tracking-[-0.025em] text-[#20110c] sm:text-5xl">
            Happy Customers
          </h2>
        </header>

        <div className="grid gap-5 md:grid-cols-3 md:gap-6">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.author}
              className="m-0 flex min-h-72 flex-col items-center rounded-[22px] bg-[#fff9ef] px-6 py-8 text-center text-[#302016] sm:px-7"
            >
              <blockquote className="mb-6 text-[16px] leading-[1.75] sm:text-[17px]">
                {testimonial.text}
              </blockquote>
              <div className="mb-5 mt-auto flex gap-1.5 text-[#f4cf27]" role="img" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }, (_, star) => (
                  <Star key={star} size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                ))}
              </div>
              <figcaption className="text-sm font-semibold uppercase tracking-[0.12em] text-[#20110c]">
                {testimonial.author}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

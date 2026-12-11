# Spark Sizing Whiteboard and Calculator

This React feature retains the original sizing inputs, YARN and theoretical allocation modes, whiteboard figures, node visualiser, performance estimate and generated Spark-submit command. Its calculation is separated in `domain/calculator.ts`; the original HTML is retained as a browser comparison fixture. The former theme stylesheet URL is preserved.

The performance model still assumes eight partitions per GB and 17 seconds per wave. These are rough estimates, not measured job performance. Browser comparisons cover the default profile and one alternate allocation profile, including the generated command; other combinations, clipboard permissions, assistive technology and physical devices remain unverified. The source's Tailwind, Font Awesome and font CDN dependencies are no longer needed; the source article remains an optional external link. The application does not store data or request device permissions.

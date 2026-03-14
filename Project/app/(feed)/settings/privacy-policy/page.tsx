import Image from "next/image";

export default function PrivacyPolicyPage() {
  return (
    <section className="w-full h-full p-5 bg-gray-100 flex justify-center items-center mt-8">
      <div className="w-full bg-white m-2 p-8 rounded-md shadow-md flex flex-col gap-10">
        <h1 className="text-[#f93d43] text-3xl font-bold mb-6">
          Privacy Policy for PinSpace
        </h1>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Introduction</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            Welcome to PinSpace. Your privacy is important to us. This Privacy
            Policy explains how PinSpace collects, uses, stores, and protects
            your personal information when you access or use our application. By
            using PinSpace, you agree to the practices described in this policy.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            PinSpace is a social platform that allows users to share pins,
            communicate with friends, explore content, and manage their personal
            profiles. In order to provide these services, we may collect certain
            types of information from users.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Information We Collect</h2>

          <h3 className="font-medium mt-8">Personal Information</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            When you create an account on PinSpace, we may collect personal
            information such as your name, username, email address, password,
            and profile image. This information is required to create and manage
            your account and provide access to our services.
          </p>

          <h3 className="font-medium mt-8">Account Information</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            Your account information may include profile details such as
            biography, profile picture, and other optional information that you
            choose to provide while using the platform.
          </p>

          <h3 className="font-medium mt-8">Usage Data</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            We automatically collect certain technical information when you use
            the platform. This may include your IP address, browser type,
            operating system, device information, pages visited, time spent on
            pages, and actions performed within the application.
          </p>

          <h3 className="font-medium mt-8">Content You Share</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            PinSpace allows users to create and share content such as pins,
            messages, and profile updates. Any information or content that you
            voluntarily post on the platform may be visible to other users
            depending on your privacy settings.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">How We Use Your Information</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
            <li>To create and manage your account</li>
            <li>To provide and maintain the PinSpace platform</li>
            <li>To allow users to communicate through chat and messaging</li>
            <li>To display pins and shared content</li>
            <li>To personalize user experience</li>
            <li>
              To improve the functionality and performance of our services
            </li>
            <li>To monitor and analyze usage patterns</li>
            <li>To ensure security and prevent fraudulent activity</li>
            <li>To respond to user support requests</li>
            <li>To send important updates related to your account</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">
            Cookies and Tracking Technologies
          </h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            PinSpace may use cookies and similar tracking technologies to
            enhance user experience, maintain session authentication, and
            analyze application performance. Cookies help us remember user
            preferences and improve the overall functionality of the platform.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            You can configure your browser to refuse cookies or notify you when
            cookies are being used. However, disabling cookies may affect some
            features of the application.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Authentication and Security</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            PinSpace implements authentication systems to protect user accounts.
            This may include secure login methods, encrypted passwords, and
            authentication tokens that allow users to remain logged in securely.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            We implement reasonable security practices to protect your
            information from unauthorized access, alteration, disclosure, or
            destruction.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">
            How We Share Your Information
          </h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            We do not sell, trade, or rent your personal information to third
            parties. However, we may share certain information with trusted
            service providers who help operate the platform, such as hosting
            providers, analytics services, or infrastructure partners.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            These service providers are required to protect your information and
            use it only for the purposes specified by PinSpace.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Data Retention</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            We retain your personal information only for as long as necessary to
            provide our services, comply with legal obligations, resolve
            disputes, and enforce our policies.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">User Rights</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            Depending on your location and applicable laws, you may have the
            right to access, update, or delete your personal information. Users
            can modify their account details through the account settings page
            within the application.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Account Deletion</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            Users may choose to delete their account at any time through the
            account management section. Once an account is deleted, associated
            personal data may be permanently removed from our systems, except
            where retention is required by law.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Children's Privacy</h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            PinSpace is not intended for children under the age of 13. We do not
            knowingly collect personal information from children. If we become
            aware that personal data from a child has been collected, we will
            take steps to remove that information.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">
            Changes to This Privacy Policy
          </h2>
          <p className="text-gray-700 text-sm leading-relaxed">
            We may update this Privacy Policy periodically to reflect changes in
            our practices, technology, or legal requirements. When changes
            occur, we will update the effective date of this policy and post the
            revised version on this page.
          </p>
        </div>

        <div className="space-y-5">
          <h2 className="text-xl font-semibold">Contact Us</h2>

          <p className="text-gray-700 text-sm">
            If you have questions or concerns regarding this Privacy Policy, you
            can contact our team members directly:
          </p>

          <h3 className="text-lg font-semibold">Meet the PinSpace Team</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            <div className="flex flex-col items-center bg-gray-50 p-4 rounded-md shadow-sm">
              <Image
                src="https://cdn.intra.42.fr/users/194b7f293313a0aa2e30572516c0fc37/souaammo.jpg"
                alt="Samir"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-cover mb-3"
              />
              <p className="font-semibold">Samir</p>

              <div className="flex gap-3 mt-2 text-sm">
                <a
                  href="https://github.com/samir-ouaammou"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  GitHub
                </a>

                <a
                  href="https://www.linkedin.com/in/samir-ouaammou-53a1b5333/"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center bg-gray-50 p-4 rounded-md shadow-sm">
              <Image
                src="https://cdn.intra.42.fr/users/d7d8e0c1a744e2b58075a19758e3b8f4/abahaded.jpg"
                alt="User 2"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-cover mb-3"
              />
              <p className="font-semibold">Abderrahim</p>

              <div className="flex gap-3 mt-2 text-sm">
                <a
                  href="https://github.com/Ahdad0"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  GitHub
                </a>

                <a
                  href="https://www.linkedin.com/in/abderrahim-ahaded-25a9b9237/"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center bg-gray-50 p-4 rounded-md shadow-sm">
              <Image
                src="https://cdn.intra.42.fr/users/aec8ce9480ba51e127875f3dc33b423e/acholo.jpeg"
                alt="User 3"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-cover mb-3"
              />
              <p className="font-semibold">Amal</p>

              <div className="flex gap-3 mt-2 text-sm">
                <a
                  href="https://github.com/hope-pyy"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  GitHub
                </a>

                <a
                  href="https://linkedin.com/"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center bg-gray-50 p-4 rounded-md shadow-sm">
              <Image
                src="https://cdn.intra.42.fr/users/0f8c563d6a5af7139aa60c604ccdb23b/shebaz.jpeg"
                alt="User 4"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-cover mb-3"
              />
              <p className="font-semibold">Samia</p>

              <div className="flex gap-3 mt-2 text-sm">
                <a
                  href="https://github.com/Samia-Hb"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  GitHub
                </a>

                <a
                  href="https://www.linkedin.com/in/samia-h-619761315/"
                  target="_blank"
                  className="text-blue-600 hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

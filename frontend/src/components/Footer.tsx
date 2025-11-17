
import { Facebook, Globe, Linkedin, Twitter } from 'lucide-react'

const Footer = () => {
  return (
      <footer className="bg-gray-50 py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 xl:px-32">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Globe className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-gray-600 text-sm">
                Bridge Breach Consult — Connecting Global Education with African Excellence.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-4">Services</h4>
              <ul className="space-y-2 text-sm">
                {['Educational Consultancy', 'HR Solutions', 'Tutorial Services', 'Global Partnerships'].map((l) => (
                  <li key={l}>
                    <a href="#" className="text-gray-600 hover:text-blue-600 transition-colors">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                {['About Us', 'Our Team', 'Careers', 'Contact'].map((l) => (
                  <li key={l}>
                    <a href="#" className="text-gray-600 hover:text-blue-600 transition-colors">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-4">Connect</h4>
              <div className="flex gap-3">
                {[Facebook, Twitter, Linkedin].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="p-2.5 bg-gray-200 rounded-lg hover:bg-blue-600 hover:text-white transition-all group"
                  >
                    <Icon className="w-5 h-5 text-gray-600 group-hover:text-white" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6 text-center">
            <p className="text-sm text-gray-600">© 2025 Bridge Breach Consult. All rights reserved.</p>
          </div>
        </div>
      </footer>
  )
}

export default Footer

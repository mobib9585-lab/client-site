import React, { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Calendar, MapPin, Building, Award } from 'lucide-react'

const Experience = () => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, threshold: 0.2 })

  const experiences = [
    {
      id: 1,
      title: 'Junior Full Stack Developer',
      company: 'Codexuslabs',
      location: 'banglore,india',
      period: '2025 - Present',
      type: 'Full-time',
      description: 'Started my professional journey as a junior developer, learning best practices and contributing to various web development projects.',
      achievements: [
        'Contributed to open-source projects',
        'Improved code quality through implementation of testing frameworks',
        'Reduced bug reports by 45% through better QA processes',
      ],
      technologies: ['ReactJs', 'Node.js', 'vite', 'Express.js', 'MongoDB','ExpressJs']
    },
    {
      id: 2,
      title: 'Junior Web Developer',
      company: 'Shaish tech pvt.',
      location: 'Chennai,india',
      period: '6 months',
      type: 'Full Time',
      description: 'Developed and maintained multiple client projects using modern web technologies. Collaborated with design team to create responsive and user-friendly interfaces.',
      achievements: [
      

         'Completed comprehensive training program',
        'Contributed to 10+ projects',
        'Learned agile development methodologies',
        'Built strong foundation in web technologies'
      ],
      technologies: ['React', 'Next.js', 'Express', 'MongoDB', 'Firebase']
    },
    {
      id: 3,
      title: 'Frontend Developer',
      company: 'Naan Mudhalvan',
      location: 'Chennai',
      period: '6 months',
      type: 'Part Time',
      description: 'Specialized in creating responsive and interactive user interfaces for various client projects. Worked closely with UX/UI designers to implement pixel-perfect designs.',
      achievements: [
        
        'Improved code quality through implementation of testing frameworks',
        'Reduced bug reports by 45% through better QA processes',
        'Contributed to open-source projects',
        'Implemented modern CSS frameworks and animations',
        'Optimized websites for SEO and performance'
      ],
      technologies: ['HTML/CSS', 'JavaScript', 'React', 'tailwind Css', 'NodeJs','ExpressJs']
    },
    {
      id: 4,
      title: 'Full Stack Developer internship,',
      company: 'Codexuslabs',
      location: 'Banglore,India',
      period: 'Present',
      type: 'Full-time',
      description: 'Working with a team of 5 developers in building scalable web applications using React, Node.js, and AWS. Implemented microservices architecture that improved system performance by 40%.',
      achievements: [
        'Built 15+ client projects from scratch',
        'Delivered 20+ responsive websites',
        'Improved code quality through implementation of testing frameworks',
        'Reduced bug reports by 45% through better QA processes',
        'Contributed to open-source projects'
      ],
      technologies: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL']
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  }

  return (
    <section id="experience" className="section-padding bg-dark-900">
      <div className="container-custom">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Work <span className="text-gradient">Experience</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              My professional journey in software development, showcasing growth, 
              achievements, and the impact I've made at various organizations.
            </p>
          </motion.div>

          {/* Timeline */}
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 transform md:-translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-primary-600 to-purple-600"></div>

            {/* Experience Items */}
            <div className="space-y-12">
              {experiences.map((exp, index) => (
                <motion.div
                  key={exp.id}
                  variants={itemVariants}
                  className={`relative flex items-center ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-4 md:left-1/2 transform md:-translate-x-1/2 w-4 h-4 bg-primary-600 rounded-full border-4 border-dark-900 z-10"></div>

                  {/* Content Card */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className={`glass-effect p-6 rounded-xl ml-12 md:ml-0 ${
                      index % 2 === 0 ? 'md:mr-8' : 'md:ml-8'
                    } md:w-5/12 card-hover`}
                  >
                    {/* Header */}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="w-5 h-5 text-primary-400" />
                        <span className="text-primary-400 font-medium">{exp.company}</span>
                        <span className="px-2 py-1 bg-primary-600/20 text-primary-400 rounded-full text-xs">
                          {exp.type}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-white mb-2">{exp.title}</h3>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{exp.period}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{exp.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-300 mb-4 leading-relaxed">
                      {exp.description}
                    </p>

                    {/* Achievements */}
                    <div className="mb-4">
                      <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                        <Award className="w-4 h-4 text-primary-400" />
                        Key Achievements
                      </h4>
                      <ul className="space-y-1">
                        {exp.achievements.map((achievement, idx) => (
                          <li key={idx} className="text-gray-400 text-sm flex items-start gap-2">
                            <span className="text-primary-400 mt-1">•</span>
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Technologies */}
                    <div>
                      <h4 className="text-white font-semibold mb-2">Technologies</h4>
                      <div className="flex flex-wrap gap-2">
                        {exp.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-1 bg-dark-700 text-gray-300 rounded text-xs font-medium"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Education Section */}
          <motion.div variants={itemVariants} className="mt-20">
            <h3 className="text-2xl md:text-3xl font-bold text-center mb-12">
              <span className="text-gradient">Education</span>
            </h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-effect p-6 rounded-xl card-hover"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-600/20 rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-primary-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white">Bachelor of Technology </h4>
                    <p className="text-gray-400">Anna University</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>2020 - 2024</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>Chennai,India</span>
                  </div>
                </div>
                <p className="text-gray-300 text-sm">
                  Sucessfully graduate from information technology background, deeply learning about that particular
                  requred things.
                </p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-effect p-6 rounded-xl card-hover"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-600/20 rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-primary-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white">Full Stack Development Internship</h4>
                    <p className="text-gray-400">Codexuslabs,Banglore</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Aprail 2025</span>
                  </div>
                </div>
                <p className="text-gray-300 text-sm">
                  Professionalism behave and gives deeply learning about indusrial activity and needy stuffs,
                  Best thanks to all.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default Experience

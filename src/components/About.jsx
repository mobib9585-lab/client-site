import React from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { Code, Coffee, Users, Award } from 'lucide-react'

const About = () => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, threshold: 0.3 })

  const stats = [
    { icon: Code, label: 'Projects Completed', value: '30+' },
    { icon: Coffee, label: 'Cups of Coffee', value: '500+' },
    { icon: Users, label: 'Happy Clients', value: '10+' },
    { icon: Award, label: 'Years Experience', value: '1.5+' },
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
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  }

  return (
    <section id="about" className="section-padding bg-dark-800/50">
      <div className="container-custom">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid lg:grid-cols-2 gap-12 items-center"
        >
          {/* Left Column - Text Content */}
          <motion.div variants={itemVariants} className="space-y-6">
            <motion.h2 
              variants={itemVariants}
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            >
              About <span className="text-gradient">Me</span>
            </motion.h2>
            
            <motion.p 
              variants={itemVariants}
              className="text-lg text-gray-300 leading-relaxed"
            >
              I'm a passionate Full Stack Developer with over 1.5 years of experience 
              creating digital solutions that make a difference. My journey in tech 
              started with a curiosity about how things work, and it has evolved into 
              a career dedicated to building exceptional user experiences.
            </motion.p>
            
            <motion.p 
              variants={itemVariants}
              className="text-lg text-gray-300 leading-relaxed"
            >
              I specialize in modern web technologies including React, Node.js, and 
              cloud platforms. I believe in writing clean, maintainable code and 
              creating applications that are not only functional but also beautiful 
              and intuitive.
            </motion.p>
            
            <motion.p 
              variants={itemVariants}
              className="text-lg text-gray-300 leading-relaxed"
            >
              When I'm not coding, you can find me exploring new technologies, 
              contributing to open-source projects, or enjoying a good cup of coffee 
              while planning my next big project.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="flex flex-wrap gap-4 pt-4"
            >
              <span className="px-4 py-2 bg-primary-600/20 text-primary-400 rounded-full text-sm font-medium">
                Problem Solver
              </span>
              <span className="px-4 py-2 bg-primary-600/20 text-primary-400 rounded-full text-sm font-medium">
                Team Player
              </span>
              <span className="px-4 py-2 bg-primary-600/20 text-primary-400 rounded-full text-sm font-medium">
                Continuous Learner
              </span>
            </motion.div>
          </motion.div>

          {/* Right Column - Stats */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-2 gap-6"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                whileHover={{ scale: 1.05 }}
                className="glass-effect p-6 text-center card-hover"
              >
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className="inline-flex items-center justify-center w-16 h-16 bg-primary-600/20 rounded-full mb-4"
                >
                  <stat.icon className="w-8 h-8 text-primary-400" />
                </motion.div>
                <motion.h3 
                  className="text-2xl md:text-3xl font-bold text-white mb-2"
                  initial={{ scale: 0 }}
                  animate={isInView ? { scale: 1 } : { scale: 0 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                >
                  {stat.value}
                </motion.h3>
                <p className="text-gray-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Skills Preview */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16"
        >
          <motion.h3 
            variants={itemVariants}
            className="text-2xl md:text-3xl font-bold text-center mb-8"
          >
            Core <span className="text-gradient">Technologies</span>
          </motion.h3>
          
          <motion.div 
            variants={itemVariants}
            className="flex flex-wrap justify-center gap-4"
          >
            {[
              'JavaScript', 'React', 'Node.js', 
              'NextJs', 'MongoDB', 'MySQL', 'AWS', 
              'HTML/CSS', 'Git', 'Tailwind CSS'
            ].map((tech, index) => (
              <motion.span
                key={tech}
                initial={{ opacity: 0, scale: 0 }}
                animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.3 }}
                whileHover={{ scale: 1.1 }}
                className="px-4 py-2 bg-dark-700 text-gray-300 rounded-lg text-sm font-medium hover:bg-primary-600/20 hover:text-primary-400 transition-all duration-300 cursor-default"
              >
                {tech}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default About

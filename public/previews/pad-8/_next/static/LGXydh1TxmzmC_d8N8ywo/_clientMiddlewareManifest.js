self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/previews\\/pad-8(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next\\/static).*))(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/((?!_next/static).*)"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()
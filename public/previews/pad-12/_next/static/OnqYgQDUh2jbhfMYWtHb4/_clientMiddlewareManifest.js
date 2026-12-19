self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/previews\\/pad-12(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next\\/static|_next\\/image|brand\\/|opengraph-image|icon\\.svg|favicon\\.ico|m\\/|u\\/).*))(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/((?!_next/static|_next/image|brand/|opengraph-image|icon\\.svg|favicon\\.ico|m/|u/).*)"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()